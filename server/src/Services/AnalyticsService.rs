#[path = "AnalyticsAggregator.rs"]
mod analytics_aggregator;

use std::collections::HashMap;
use std::sync::RwLock;
use std::time::{Duration, Instant};

use chrono::{Duration as ChronoDuration, Utc};
use uuid::Uuid;

use crate::analytics_models::{AnalyticsEventDoc, AnalyticsSummary, PublicAnalyticsSummary};
use crate::analytics_repository::AnalyticsRepository;
use crate::security::RlsScope;
use crate::services::ServiceError;

struct CachedSummary {
    summary: AnalyticsSummary,
    expires_at: Instant,
}

pub struct AnalyticsService {
    repo: AnalyticsRepository,
    cache: RwLock<HashMap<String, CachedSummary>>,
    ttl: Duration,
}

impl AnalyticsService {
    pub fn new(repo: AnalyticsRepository) -> Self {
        Self {
            repo,
            cache: RwLock::new(HashMap::new()),
            ttl: Duration::from_secs(10),
        }
    }

    fn invalidate_cache(&self) {
        if let Ok(mut guard) = self.cache.write() {
            guard.clear();
        }
    }

    fn trim_len(input: &str, max: usize) -> String {
        input.trim().chars().take(max).collect()
    }

    pub async fn record_event(
        &self,
        mut event: AnalyticsEventDoc,
    ) -> Result<AnalyticsEventDoc, ServiceError> {
        if event.id.trim().is_empty() {
            event.id = Uuid::new_v4().to_string();
        }
        event.path = Self::trim_len(&event.path, 240);
        if event.path.is_empty() || !event.path.starts_with('/') {
            event.path = "/".to_string();
        }
        event.page_group = if event.path.starts_with("/admin") {
            "admin".to_string()
        } else {
            "public".to_string()
        };
        event.referrer = Self::trim_len(&event.referrer, 400);
        event.referrer_domain = if event.referrer_domain.trim().is_empty() {
            "Direct".to_string()
        } else {
            Self::trim_len(&event.referrer_domain, 120)
        };
        event.visitor_ip = if event.visitor_ip.trim().is_empty() {
            "127.0.0.1".to_string()
        } else {
            Self::trim_len(&event.visitor_ip, 64)
        };
        event.visitor_hash = if event.visitor_hash.trim().is_empty() {
            event.visitor_ip.clone()
        } else {
            Self::trim_len(&event.visitor_hash, 80)
        };
        event.session_id = if event.session_id.trim().is_empty() {
            event.visitor_hash.clone()
        } else {
            Self::trim_len(&event.session_id, 80)
        };
        event.device_type = Self::trim_len(&event.device_type, 32);
        event.browser = Self::trim_len(&event.browser, 40);
        event.os = Self::trim_len(&event.os, 40);
        event.screen_size = Self::trim_len(&event.screen_size, 32);
        event.country = if event.country.trim().is_empty() {
            "Local".to_string()
        } else {
            Self::trim_len(&event.country, 48)
        };
        event.duration_ms = event.duration_ms.clamp(0, 3_600_000);
        event.created_at = Utc::now().to_rfc3339();

        self.repo.insert_event(&event).await?;
        self.invalidate_cache();
        Ok(event)
    }

    pub async fn get_summary(
        &self,
        rls: &RlsScope,
        range: &str,
        scope: &str,
    ) -> Result<AnalyticsSummary, ServiceError> {
        if rls.admin_id().is_none() {
            return Err(ServiceError::Forbidden(
                "analytics".into(),
                "read".into(),
            ));
        }

        let clean_range = match range {
            "24h" | "7d" | "30d" | "90d" | "all" => range,
            _ => "7d",
        };
        let clean_scope = match scope {
            "all" | "public" | "admin" => scope,
            _ => "all",
        };

        let cache_key = format!("{}|{}", clean_range, clean_scope);
        if let Ok(guard) = self.cache.read() {
            if let Some(entry) = guard.get(&cache_key) {
                if Instant::now() < entry.expires_at {
                    return Ok(entry.summary.clone());
                }
            }
        }

        let since_iso = match clean_range {
            "24h" => Some((Utc::now() - ChronoDuration::hours(24)).to_rfc3339()),
            "7d" => Some((Utc::now() - ChronoDuration::days(7)).to_rfc3339()),
            "30d" => Some((Utc::now() - ChronoDuration::days(30)).to_rfc3339()),
            "90d" => Some((Utc::now() - ChronoDuration::days(90)).to_rfc3339()),
            _ => None,
        };

        let events = self
            .repo
            .find_events(since_iso.as_deref(), clean_scope, 10_000)
            .await?;

        let summary = analytics_aggregator::aggregate_events(clean_range, clean_scope, &events);

        if let Ok(mut guard) = self.cache.write() {
            guard.insert(
                cache_key,
                CachedSummary {
                    summary: summary.clone(),
                    expires_at: Instant::now() + self.ttl,
                },
            );
        }

        Ok(summary)
    }

    pub async fn get_public_summary(
        &self,
        range: &str,
    ) -> Result<PublicAnalyticsSummary, ServiceError> {
        let clean_range = match range {
            "24h" | "7d" | "30d" | "90d" | "all" => range,
            _ => "7d",
        };

        let cache_key = format!("{}|public", clean_range);
        if let Ok(guard) = self.cache.read() {
            if let Some(entry) = guard.get(&cache_key) {
                if Instant::now() < entry.expires_at {
                    return Ok(Self::to_public_summary(&entry.summary));
                }
            }
        }

        let since_iso = match clean_range {
            "24h" => Some((Utc::now() - ChronoDuration::hours(24)).to_rfc3339()),
            "7d" => Some((Utc::now() - ChronoDuration::days(7)).to_rfc3339()),
            "30d" => Some((Utc::now() - ChronoDuration::days(30)).to_rfc3339()),
            "90d" => Some((Utc::now() - ChronoDuration::days(90)).to_rfc3339()),
            _ => None,
        };

        let events = self
            .repo
            .find_events(since_iso.as_deref(), "public", 10_000)
            .await?;

        let summary = analytics_aggregator::aggregate_events(clean_range, "public", &events);
        let public_summary = Self::to_public_summary(&summary);

        if let Ok(mut guard) = self.cache.write() {
            guard.insert(
                cache_key,
                CachedSummary {
                    summary,
                    expires_at: Instant::now() + self.ttl,
                },
            );
        }

        Ok(public_summary)
    }

    fn to_public_summary(summary: &AnalyticsSummary) -> PublicAnalyticsSummary {
        let public_pages = summary
            .top_pages
            .iter()
            .filter(|p| !p.label.starts_with("/admin"))
            .cloned()
            .collect();

        PublicAnalyticsSummary {
            range: summary.range.clone(),
            total_pageviews: summary.public_views,
            unique_visitors: summary.unique_visitors,
            total_sessions: summary.total_sessions,
            bounce_rate: summary.bounce_rate,
            avg_views_per_session: summary.avg_views_per_session,
            series: summary.series.clone(),
            top_pages: public_pages,
            countries: summary.countries.clone(),
        }
    }
}
