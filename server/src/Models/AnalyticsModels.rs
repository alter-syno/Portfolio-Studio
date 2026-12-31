use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsEventDoc {
    #[serde(default)]
    pub id: String,
    pub path: String,
    #[serde(default = "default_page_group")]
    pub page_group: String,
    #[serde(default)]
    pub referrer: String,
    #[serde(default = "default_direct")]
    pub referrer_domain: String,
    #[serde(default = "default_ip")]
    pub visitor_ip: String,
    #[serde(default)]
    pub visitor_hash: String,
    #[serde(default)]
    pub session_id: String,
    #[serde(default = "default_unknown")]
    pub device_type: String,
    #[serde(default = "default_unknown")]
    pub browser: String,
    #[serde(default = "default_unknown")]
    pub os: String,
    #[serde(default)]
    pub screen_size: String,
    #[serde(default = "default_local")]
    pub country: String,
    #[serde(default)]
    pub duration_ms: i64,
    #[serde(default)]
    pub created_at: String,
}

fn default_page_group() -> String {
    "public".to_string()
}

fn default_direct() -> String {
    "Direct".to_string()
}

fn default_ip() -> String {
    "127.0.0.1".to_string()
}

fn default_unknown() -> String {
    "Unknown".to_string()
}

fn default_local() -> String {
    "Local".to_string()
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsQuery {
    #[serde(default = "default_range")]
    pub range: String,
    #[serde(default = "default_scope")]
    pub scope: String,
}

fn default_range() -> String {
    "7d".to_string()
}

fn default_scope() -> String {
    "all".to_string()
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TimeBucket {
    pub label: String,
    pub pageviews: usize,
    pub visitors: usize,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RankedMetric {
    pub label: String,
    pub views: usize,
    pub visitors: usize,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub page_group: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RecentVisit {
    pub id: String,
    pub path: String,
    pub page_group: String,
    pub visitor_ip: String,
    pub country: String,
    pub device_type: String,
    pub browser: String,
    pub os: String,
    pub referrer_domain: String,
    pub screen_size: String,
    pub duration_ms: i64,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AnalyticsSummary {
    pub range: String,
    pub scope: String,
    pub total_pageviews: usize,
    pub unique_visitors: usize,
    pub unique_ips: usize,
    pub total_sessions: usize,
    pub public_views: usize,
    pub admin_views: usize,
    pub bounce_rate: f64,
    pub avg_views_per_session: f64,
    pub avg_duration_sec: f64,
    pub series: Vec<TimeBucket>,
    pub top_pages: Vec<RankedMetric>,
    pub top_referrers: Vec<RankedMetric>,
    pub devices: Vec<RankedMetric>,
    pub browsers: Vec<RankedMetric>,
    pub operating_systems: Vec<RankedMetric>,
    pub countries: Vec<RankedMetric>,
    pub recent_visits: Vec<RecentVisit>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PublicAnalyticsSummary {
    pub range: String,
    pub total_pageviews: usize,
    pub unique_visitors: usize,
    pub total_sessions: usize,
    pub bounce_rate: f64,
    pub avg_views_per_session: f64,
    pub series: Vec<TimeBucket>,
    pub top_pages: Vec<RankedMetric>,
    pub countries: Vec<RankedMetric>,
}
