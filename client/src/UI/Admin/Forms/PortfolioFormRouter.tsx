"use client";

import type { PortfolioResourceKey } from "@/Infrastructure/Routes/RouteRegistry";
import type { FormRecord } from "@/UI/Admin/Forms/FormPrimitives";
import {
  HeroPhotoForm,
  ProfileForm,
  SocialForm,
} from "@/UI/Admin/Forms/HomeForms";
import { EducationForm, ExperienceForm } from "@/UI/Admin/Forms/AboutForms";
import { ProjectForm, TechStackForm } from "@/UI/Admin/Forms/CatalogForms";
import { ArticleForm, ContentItemForm } from "@/UI/Admin/Forms/ContentForms";
import {
  ComparisonRowForm,
  StudyTrackForm,
} from "@/UI/Admin/Forms/NextUpForms";
import { GuestbookForm, ServiceForm } from "@/UI/Admin/Forms/CommunityForms";

interface PortfolioFormRouterProps {
  resource: PortfolioResourceKey;
  value: FormRecord;
  onChange: (next: FormRecord) => void;
}

export function PortfolioFormRouter({
  resource,
  value,
  onChange,
}: PortfolioFormRouterProps) {
  switch (resource) {
    case "profile":
      return <ProfileForm value={value} onChange={onChange} />;
    case "hero-photos":
      return <HeroPhotoForm value={value} onChange={onChange} />;
    case "socials":
      return <SocialForm value={value} onChange={onChange} />;
    case "experiences":
      return <ExperienceForm value={value} onChange={onChange} />;
    case "education":
      return <EducationForm value={value} onChange={onChange} />;
    case "tech-stack":
      return <TechStackForm value={value} onChange={onChange} />;
    case "projects":
      return <ProjectForm value={value} onChange={onChange} />;
    case "content":
      return <ContentItemForm value={value} onChange={onChange} />;
    case "articles":
      return <ArticleForm value={value} onChange={onChange} />;
    case "study-tracks":
      return <StudyTrackForm value={value} onChange={onChange} />;
    case "comparison-rows":
      return <ComparisonRowForm value={value} onChange={onChange} />;
    case "services":
      return <ServiceForm value={value} onChange={onChange} />;
    case "guestbook":
      return <GuestbookForm value={value} onChange={onChange} />;
  }
}
