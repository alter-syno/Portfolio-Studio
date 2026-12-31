use std::collections::{BTreeMap, HashMap, HashSet};

use crate::analytics_models::{
    AnalyticsEventDoc, AnalyticsSummary, RankedMetric, RecentVisit, TimeBucket,
};

fn rank_map(
    counts: HashMap<String, (usize, HashSet<String>, Option<String>)>,
    limit: usize,
) -> Vec<RankedMetric> {
    let mut list: Vec<RankedMetric> = counts
        .into_iter()
        .map(|(label, (views, visitors, page_group))| RankedMetric {
            label,
            views,
            visitors: visitors.len(),
            page_group,
        })
        .collect();
    list.sort_by(|a, b| b.views.cmp(&a.views).then_with(|| a.label.cmp(&b.label)));
    list.truncate(limit);
    list
}

pub fn aggregate_events(
    range: &str,
    scope: &str,
    events: &[AnalyticsEventDoc],
) -> AnalyticsSummary {
    let total_pageviews = events.len();
    let mut unique_visitors = HashSet::new();
    let mut unique_ips = HashSet::new();
    let mut session_views: HashMap<String, usize> = HashMap::new();
    let mut public_views = 0usize;
    let mut admin_views = 0usize;
    let mut duration_sum = 0i64;
    let mut duration_count = 0usize;

    let mut buckets: BTreeMap<String, (usize, HashSet<String>)> = BTreeMap::new();
    let mut pages: HashMap<String, (usize, HashSet<String>, Option<String>)> = HashMap::new();
    let mut referrers: HashMap<String, (usize, HashSet<String>, Option<String>)> = HashMap::new();
    let mut devices: HashMap<String, (usize, HashSet<String>, Option<String>)> = HashMap::new();
    let mut browsers: HashMap<String, (usize, HashSet<String>, Option<String>)> = HashMap::new();
    let mut os_map: HashMap<String, (usize, HashSet<String>, Option<String>)> = HashMap::new();
    let mut countries: HashMap<String, (usize, HashSet<String>, Option<String>)> = HashMap::new();

    let hourly = range == "24h";

    for ev in events {
        unique_visitors.insert(ev.visitor_hash.clone());
        unique_ips.insert(ev.visitor_ip.clone());
        *session_views.entry(ev.session_id.clone()).or_insert(0) += 1;

        if ev.page_group == "admin" {
            admin_views += 1;
        } else {
            public_views += 1;
        }

        if ev.duration_ms > 0 {
            duration_sum += ev.duration_ms;
            duration_count += 1;
        }

        let bucket_key = if hourly {
            ev.created_at.chars().take(13).collect::<String>() + ":00"
        } else {
            ev.created_at.chars().take(10).collect::<String>()
        };
        let b_entry = buckets
            .entry(bucket_key)
            .or_insert_with(|| (0, HashSet::new()));
        b_entry.0 += 1;
        b_entry.1.insert(ev.visitor_hash.clone());

        let p_entry = pages
            .entry(ev.path.clone())
            .or_insert_with(|| (0, HashSet::new(), Some(ev.page_group.clone())));
        p_entry.0 += 1;
        p_entry.1.insert(ev.visitor_hash.clone());

        for (map, key) in [
            (&mut referrers, &ev.referrer_domain),
            (&mut devices, &ev.device_type),
            (&mut browsers, &ev.browser),
            (&mut os_map, &ev.os),
            (&mut countries, &ev.country),
        ] {
            let entry = map
                .entry(key.clone())
                .or_insert_with(|| (0, HashSet::new(), None));
            entry.0 += 1;
            entry.1.insert(ev.visitor_hash.clone());
        }
    }

    let total_sessions = session_views.len();
    let bounced = session_views.values().filter(|&&c| c <= 1).count();
    let bounce_rate = if total_sessions > 0 {
        ((bounced as f64 / total_sessions as f64) * 1000.0).round() / 10.0
    } else {
        0.0
    };
    let avg_views_per_session = if total_sessions > 0 {
        ((total_pageviews as f64 / total_sessions as f64) * 100.0).round() / 100.0
    } else {
        0.0
    };
    let avg_duration_sec = if duration_count > 0 {
        ((duration_sum as f64 / duration_count as f64 / 1000.0) * 10.0).round() / 10.0
    } else {
        0.0
    };

    let series: Vec<TimeBucket> = buckets
        .into_iter()
        .map(|(label, (pageviews, visitors))| TimeBucket {
            label,
            pageviews,
            visitors: visitors.len(),
        })
        .collect();

    let recent_visits: Vec<RecentVisit> = events
        .iter()
        .take(80)
        .map(|ev| RecentVisit {
            id: ev.id.clone(),
            path: ev.path.clone(),
            page_group: ev.page_group.clone(),
            visitor_ip: ev.visitor_ip.clone(),
            country: ev.country.clone(),
            device_type: ev.device_type.clone(),
            browser: ev.browser.clone(),
            os: ev.os.clone(),
            referrer_domain: ev.referrer_domain.clone(),
            screen_size: ev.screen_size.clone(),
            duration_ms: ev.duration_ms,
            created_at: ev.created_at.clone(),
        })
        .collect();

    AnalyticsSummary {
        range: range.to_string(),
        scope: scope.to_string(),
        total_pageviews,
        unique_visitors: unique_visitors.len(),
        unique_ips: unique_ips.len(),
        total_sessions,
        public_views,
        admin_views,
        bounce_rate,
        avg_views_per_session,
        avg_duration_sec,
        series,
        top_pages: rank_map(pages, 12),
        top_referrers: rank_map(referrers, 8),
        devices: rank_map(devices, 6),
        browsers: rank_map(browsers, 8),
        operating_systems: rank_map(os_map, 8),
        countries: rank_map(countries, 10),
        recent_visits,
    }
}
