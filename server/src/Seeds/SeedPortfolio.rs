#[path = "SeedSchemas.rs"]
mod seed_schemas;
#[path = "SeedContentHelpers.rs"]
mod seed_content_helpers;

use std::collections::HashMap;
use std::path::PathBuf;

use chrono::Utc;
use mongodb::Client;
use portfolio_server::{
    config::AppConfig,
    models::{
        EducationDoc, ExperienceDoc, HeroPhotoDoc, SiteProfileDoc, SocialLinkDoc,
        PRIMARY_PROFILE_ID,
    },
    repositories::PortfolioRepository,
    services::CloudinaryService,
};
use seed_schemas::PortfolioSeedBundle;

struct PortfolioSeeder {
    config: AppConfig,
    cloudinary: CloudinaryService,
    repo: PortfolioRepository,
    bundle: PortfolioSeedBundle,
}

impl PortfolioSeeder {
    async fn init() -> Result<Self, Box<dyn std::error::Error>> {
        let config = AppConfig::from_env()?;
        let cloudinary = CloudinaryService::new(&config);

        let seed_json_path = PathBuf::from("src/Seeds/PortfolioSeedData.json");
        let raw = tokio::fs::read_to_string(&seed_json_path).await?;
        let bundle: PortfolioSeedBundle = serde_json::from_str(&raw)?;

        let mongo_client = Client::with_uri_str(&config.mongodb_uri).await?;
        let db = mongo_client.database(&config.mongodb_db_name);
        let repo = PortfolioRepository::new(db);

        Ok(Self {
            config,
            cloudinary,
            repo,
            bundle,
        })
    }

    async fn upload_local_images(&self) -> HashMap<String, String> {
        let images_dir = PathBuf::from("../client/public/images");
        let mut resolved = HashMap::new();

        for (key, entry) in &self.bundle.local_images {
            let path = images_dir.join(&entry.file);
            match self
                .cloudinary
                .upload_local_file(&path, "portfolio/seeded", &entry.public_id)
                .await
            {
                Ok(url) => {
                    println!("[SeedPortfolio] Uploaded {} -> Cloudinary", entry.file);
                    resolved.insert(key.clone(), url);
                }
                Err(err) => {
                    eprintln!(
                        "[SeedPortfolio] Cloudinary skipped for {} ({}); using fallback {}",
                        entry.file, err, entry.fallback
                    );
                    resolved.insert(key.clone(), entry.fallback.clone());
                }
            }
        }
        resolved
    }

    async fn run(self) -> Result<(), Box<dyn std::error::Error>> {
        let uploaded = self.upload_local_images().await;
        self.repo.ensure_indexes().await?;
        println!("[SeedPortfolio] MongoDB indexes created/verified.");

        let owner = format!("admin:{}", self.config.seed_admin_username);
        let now = Utc::now();

        let p = &self.bundle.profile;
        let profile = SiteProfileDoc {
            id: PRIMARY_PROFILE_ID.into(),
            owner_admin_id: owner.clone(),
            updated_by_admin_id: Some(owner.clone()),
            first_name: p.first_name.clone(),
            last_name: p.last_name.clone(),
            full_name: p.full_name.clone(),
            role: p.role.clone(),
            email: p.email.clone(),
            github_url: p.github_url.clone(),
            blog_url: p.blog_url.clone(),
            cv_url: p.cv_url.clone(),
            hero_bio: p.hero_bio.clone(),
            about_short_bio: p.about_short_bio.clone(),
            about_long_bio: p.about_long_bio.clone(),
            footer_subtext: p.footer_subtext.clone(),
            footer_mountains_src: uploaded.get("footerMountains").cloned(),
            claude_code_mascot_src: uploaded.get("claudeMascot").cloned(),
            next_up: p.next_up.clone(),
            portrait: p.portrait.clone(),
            favorite_track: p.favorite_track.clone(),
            tv_frames: p.tv_frames.clone(),
            updated_at: now,
        };
        self.repo.upsert_profile(&profile).await?;

        for h in &self.bundle.hero_photos {
            let src = h
                .local_image_key
                .as_ref()
                .and_then(|k| uploaded.get(k).cloned())
                .unwrap_or_else(|| h.src.clone());
            let doc_val = HeroPhotoDoc {
                id: h.id.clone(),
                profile_id: PRIMARY_PROFILE_ID.into(),
                owner_admin_id: owner.clone(),
                slot: h.slot.clone(),
                src,
                alt: h.alt.clone(),
                sort_order: h.sort_order,
                updated_at: now,
            };
            self.repo
                .upsert_by_id(&self.repo.hero_photos(), &doc_val.id, &doc_val)
                .await?;
        }

        for s in &self.bundle.socials {
            let doc_val = SocialLinkDoc {
                id: s.id.clone(),
                profile_id: PRIMARY_PROFILE_ID.into(),
                owner_admin_id: owner.clone(),
                name: s.name.clone(),
                handle: s.handle.clone(),
                url: s.url.clone(),
                icon: s.icon.clone(),
                sort_order: s.sort_order,
                updated_at: now,
            };
            self.repo
                .upsert_by_id(&self.repo.socials(), &doc_val.id, &doc_val)
                .await?;
        }

        for e in &self.bundle.experiences {
            let doc_val = ExperienceDoc {
                id: e.id.clone(),
                profile_id: PRIMARY_PROFILE_ID.into(),
                owner_admin_id: owner.clone(),
                role: e.role.clone(),
                company: e.company.clone(),
                company_url: e.company_url.clone(),
                period: e.period.clone(),
                location: e.location.clone(),
                summary: e.summary.clone(),
                sort_order: e.sort_order,
                updated_at: now,
            };
            self.repo
                .upsert_by_id(&self.repo.experiences(), &doc_val.id, &doc_val)
                .await?;
        }

        for ed in &self.bundle.education {
            let doc_val = EducationDoc {
                id: ed.id.clone(),
                profile_id: PRIMARY_PROFILE_ID.into(),
                owner_admin_id: owner.clone(),
                degree: ed.degree.clone(),
                details: ed.details.clone(),
                institution: ed.institution.clone(),
                institution_url: ed.institution_url.clone(),
                period: ed.period.clone(),
                sort_order: ed.sort_order,
                updated_at: now,
            };
            self.repo
                .upsert_by_id(&self.repo.education(), &doc_val.id, &doc_val)
                .await?;
        }

        seed_content_helpers::seed_catalog_and_content(&self.repo, &self.bundle, &owner, now)
            .await?;

        println!("[SeedPortfolio] Successfully seeded all collections from src/Seeds/PortfolioSeedData.json!");
        Ok(())
    }
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let seeder = PortfolioSeeder::init().await?;
    seeder.run().await
}
