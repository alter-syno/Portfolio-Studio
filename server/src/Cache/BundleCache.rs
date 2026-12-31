use std::time::{Duration, Instant};

use tokio::sync::RwLock;

use crate::models::PortfolioBundleResponse;

const CACHE_TTL: Duration = Duration::from_secs(30);

pub struct BundleCache {
    public_bundle: RwLock<Option<(Instant, PortfolioBundleResponse)>>,
}

impl BundleCache {
    pub fn new() -> Self {
        Self {
            public_bundle: RwLock::new(None),
        }
    }

    pub async fn get_public(&self) -> Option<PortfolioBundleResponse> {
        let guard = self.public_bundle.read().await;
        if let Some((stored_at, bundle)) = guard.as_ref() {
            if stored_at.elapsed() < CACHE_TTL {
                return Some(bundle.clone());
            }
        }
        None
    }

    pub async fn set_public(&self, bundle: PortfolioBundleResponse) {
        let mut guard = self.public_bundle.write().await;
        *guard = Some((Instant::now(), bundle));
    }

    pub async fn invalidate(&self) {
        let mut guard = self.public_bundle.write().await;
        *guard = None;
    }
}
