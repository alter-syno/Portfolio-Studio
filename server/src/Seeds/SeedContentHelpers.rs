use chrono::{DateTime, Utc};
use portfolio_server::{
    models::{
        ArticleDoc, ComparisonRowDoc, ContentItemDoc, GuestbookEntryDoc, ProjectDoc,
        ServiceOfferingDoc, StudyTrackDoc, TechStackDoc, PRIMARY_PROFILE_ID,
    },
    repositories::PortfolioRepository,
};

use crate::seed_schemas::PortfolioSeedBundle;

pub async fn seed_catalog_and_content(
    repo: &PortfolioRepository,
    bundle: &PortfolioSeedBundle,
    owner: &str,
    now: DateTime<Utc>,
) -> Result<(), Box<dyn std::error::Error>> {
    for ts in &bundle.tech_stack {
        let doc_val = TechStackDoc {
            id: ts.id.clone(),
            profile_id: PRIMARY_PROFILE_ID.into(),
            owner_admin_id: owner.to_string(),
            category: ts.category.clone(),
            group: ts.group.clone(),
            since: ts.since.clone(),
            items: ts.items.clone(),
            tone: ts.tone.clone(),
            sort_order: ts.sort_order,
            updated_at: now,
        };
        repo.upsert_by_id(&repo.tech_stack(), &doc_val.id, &doc_val).await?;
    }

    for pr in &bundle.projects {
        let doc_val = ProjectDoc {
            id: pr.id.clone(),
            profile_id: PRIMARY_PROFILE_ID.into(),
            owner_admin_id: owner.to_string(),
            title: pr.title.clone(),
            tagline: pr.tagline.clone(),
            year: pr.year.clone(),
            tags: pr.tags.clone(),
            url: pr.url.clone(),
            featured: pr.featured,
            tone: pr.tone.clone(),
            sort_order: pr.sort_order,
            updated_at: now,
        };
        repo.upsert_by_id(&repo.projects(), &doc_val.id, &doc_val).await?;
    }

    for c in &bundle.content_items {
        let doc_val = ContentItemDoc {
            id: c.id.clone(),
            profile_id: PRIMARY_PROFILE_ID.into(),
            owner_admin_id: owner.to_string(),
            article_slug: c.article_slug.clone(),
            kind: c.kind.clone(),
            date: c.date.clone(),
            title: c.title.clone(),
            description: c.description.clone(),
            host: c.host.clone(),
            url: c.url.clone(),
            tone: c.tone.clone(),
            thumbnail: c.thumbnail.clone(),
            sort_order: c.sort_order,
            updated_at: now,
        };
        repo.upsert_by_id(&repo.content_items(), &doc_val.id, &doc_val).await?;
    }

    for a in &bundle.articles {
        let doc_val = ArticleDoc {
            id: a.id.clone(),
            profile_id: PRIMARY_PROFILE_ID.into(),
            owner_admin_id: owner.to_string(),
            slug: a.slug.clone(),
            date: a.date.clone(),
            read_time: a.read_time.clone(),
            title: a.title.clone(),
            description: a.description.clone(),
            tone: a.tone.clone(),
            tags: a.tags.clone(),
            thumbnail: a.thumbnail.clone(),
            sections: a.sections.clone(),
            published: a.published,
            sort_order: a.sort_order,
            updated_at: now,
        };
        repo.upsert_by_id(&repo.articles(), &doc_val.id, &doc_val).await?;
    }

    for st in &bundle.study_tracks {
        let doc_val = StudyTrackDoc {
            id: st.id.clone(),
            profile_id: PRIMARY_PROFILE_ID.into(),
            owner_admin_id: owner.to_string(),
            name: st.name.clone(),
            tagline: st.tagline.clone(),
            tone: st.tone.clone(),
            why: st.why.clone(),
            focus_areas: st.focus_areas.clone(),
            build_targets: st.build_targets.clone(),
            resources: st.resources.clone(),
            sort_order: st.sort_order,
            updated_at: now,
        };
        repo.upsert_by_id(&repo.study_tracks(), &doc_val.id, &doc_val).await?;
    }

    for cr in &bundle.comparison_rows {
        let doc_val = ComparisonRowDoc {
            id: cr.id.clone(),
            profile_id: PRIMARY_PROFILE_ID.into(),
            owner_admin_id: owner.to_string(),
            dimension: cr.dimension.clone(),
            go: cr.go.clone(),
            rust: cr.rust.clone(),
            sort_order: cr.sort_order,
            updated_at: now,
        };
        repo.upsert_by_id(&repo.comparison_rows(), &doc_val.id, &doc_val).await?;
    }

    for srv in &bundle.services {
        let doc_val = ServiceOfferingDoc {
            id: srv.id.clone(),
            profile_id: PRIMARY_PROFILE_ID.into(),
            owner_admin_id: owner.to_string(),
            number: srv.number.clone(),
            title: srv.title.clone(),
            tagline: srv.tagline.clone(),
            description: srv.description.clone(),
            deliverables: srv.deliverables.clone(),
            turnaround: srv.turnaround.clone(),
            ideal_for: srv.ideal_for.clone(),
            cta_subject: srv.cta_subject.clone(),
            tone: srv.tone.clone(),
            active: srv.active,
            sort_order: srv.sort_order,
            updated_at: now,
        };
        repo.upsert_by_id(&repo.services(), &doc_val.id, &doc_val).await?;
    }

    for gb in &bundle.guestbook_entries {
        let doc_val = GuestbookEntryDoc {
            id: gb.id.clone(),
            author_id: None,
            author_avatar: None,
            author_provider: None,
            name: gb.name.clone(),
            handle: gb.handle.clone(),
            website: gb.website.clone(),
            message: gb.message.clone(),
            images: Vec::new(),
            reactions: Vec::new(),
            pinned: true,
            approved: gb.approved,
            edited_by: None,
            created_at: now,
            updated_at: None,
        };
        repo.upsert_guestbook_entry(&doc_val).await?;
    }

    Ok(())
}
