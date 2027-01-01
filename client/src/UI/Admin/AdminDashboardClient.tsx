"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import type { AdminSessionUser } from "@/Auth/NextAuthConfig";
import {
  ADMIN_CLIENT_ROUTES,
  type PortfolioResourceKey,
  RESOURCE_TO_PERMISSION,
} from "@/Infrastructure/Routes/RouteRegistry";
import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { ContentCurves, SpeakingOrbits } from "@/UI/Decorations/Orbits";
import { ConfirmDialog } from "@/UI/Common/ConfirmDialog";
import { PortfolioCrudPanel } from "@/UI/Admin/PortfolioCrudPanel";
import { AdminGuestbookPanel } from "@/UI/Admin/Guestbook/AdminGuestbookPanel";
import { AdminUsersPanel } from "@/UI/Admin/AdminUsersPanel";
import { ActivityLogsPanel } from "@/UI/Admin/ActivityLogsPanel";
import { AnalyticsPanel } from "@/UI/Admin/Analytics/AnalyticsPanel";
import {
  AdminNavbar,
  ROUTE_GROUPS,
  type RouteGroupKey,
} from "@/UI/Admin/Layout/AdminNavbar";

type TeamSubTab = "members" | "activity";

export function AdminDashboardClient({
  session,
}: {
  session: AdminSessionUser;
}) {
  const [activeRoute, setActiveRoute] = useState<RouteGroupKey>("home");
  const [activeSection, setActiveSection] =
    useState<PortfolioResourceKey>("profile");
  const [teamTab, setTeamTab] = useState<TeamSubTab>("members");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const can = (resource: string, action: string) =>
    session.role === "SUPER_ADMIN" ||
    session.permissions.includes(`${resource}:${action}`);

  const canManageAdmins = can("admins", "read");
  const currentGroup = ROUTE_GROUPS.find((g) => g.key === activeRoute);

  function selectRoute(routeKey: RouteGroupKey) {
    setActiveRoute(routeKey);
    setMobileMenuOpen(false);
    const group = ROUTE_GROUPS.find((g) => g.key === routeKey);
    if (group && group.sections.length > 0) {
      setActiveSection(group.sections[0].key);
    }
  }

  async function confirmSignOut() {
    setSigningOut(true);
    await signOut({ callbackUrl: ADMIN_CLIENT_ROUTES.login });
  }

  const subTabClass = (active: boolean) =>
    `relative cursor-pointer border-0 bg-transparent pb-2 font-mono text-[0.78rem] tracking-[0.04em] transition-colors duration-200 after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:bg-ink after:transition-transform after:duration-300 after:ease-[var(--ease)] hover:text-ink ${
      active ? "text-ink after:scale-x-100" : "text-ink-muted after:scale-x-0"
    }`;

  return (
    <div className="relative min-h-screen w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <SpeakingOrbits />
        <ContentCurves />
        <HeroBotanicalBranch className="top-16 left-2 opacity-[0.1]" />
        <CornerSprig className="top-16 right-4 opacity-[0.11]" />
        <PottedBotanical className="right-6 bottom-2 opacity-[0.1]" />
      </div>

      <AdminNavbar
        activeRoute={activeRoute}
        publicHref={currentGroup?.publicHref ?? "/"}
        canManageAdmins={canManageAdmins}
        mobileMenuOpen={mobileMenuOpen}
        onSelectRoute={selectRoute}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        onRequestSignOut={() => {
          setMobileMenuOpen(false);
          setSignOutConfirmOpen(true);
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1040px] px-[var(--gutter)] py-7">
        {currentGroup && currentGroup.sections.length > 1 ? (
          <div
            className="fade-up mb-5 flex flex-wrap items-center gap-6 border-b border-rule"
            role="tablist"
            aria-label={`${currentGroup.navLabel} sections`}
            style={{ ["--step" as string]: 0 }}
          >
            {currentGroup.sections.map((sec) => (
              <button
                key={sec.key}
                type="button"
                role="tab"
                aria-selected={activeSection === sec.key}
                onClick={() => setActiveSection(sec.key)}
                className={subTabClass(activeSection === sec.key)}
              >
                {sec.label.toLowerCase()}
              </button>
            ))}
          </div>
        ) : null}

        {activeRoute === "analytics" ? (
          <AnalyticsPanel />
        ) : activeRoute === "team" && canManageAdmins ? (
          <>
            <div
              className="fade-up mb-5 flex items-center gap-6 border-b border-rule"
              role="tablist"
              aria-label="Team sections"
              style={{ ["--step" as string]: 0 }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={teamTab === "members"}
                onClick={() => setTeamTab("members")}
                className={subTabClass(teamTab === "members")}
              >
                team members
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={teamTab === "activity"}
                onClick={() => setTeamTab("activity")}
                className={subTabClass(teamTab === "activity")}
              >
                activity log
              </button>
            </div>
            {teamTab === "activity" ? (
              <ActivityLogsPanel />
            ) : (
              <AdminUsersPanel currentAdminId={session.id} />
            )}
          </>
        ) : activeSection === "guestbook" ? (
          <AdminGuestbookPanel
            canUpdate={can("content", "update")}
            canDelete={can("content", "delete")}
          />
        ) : (
          <PortfolioCrudPanel
            resource={activeSection}
            label={
              currentGroup?.sections.find((s) => s.key === activeSection)
                ?.label ?? activeSection
            }
            canCreate={can(RESOURCE_TO_PERMISSION[activeSection], "create")}
            canUpdate={can(RESOURCE_TO_PERMISSION[activeSection], "update")}
            canDelete={can(RESOURCE_TO_PERMISSION[activeSection], "delete")}
          />
        )}
      </div>

      <ConfirmDialog
        open={signOutConfirmOpen}
        title="Sign out of Studio?"
        description="You will be returned to the sign-in screen and will need to sign in again to make changes."
        confirmLabel="Yes, sign out"
        cancelLabel="Stay signed in"
        busy={signingOut}
        onConfirm={() => void confirmSignOut()}
        onCancel={() => setSignOutConfirmOpen(false)}
      />
    </div>
  );
}
