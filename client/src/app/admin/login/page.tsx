import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/Auth/NextAuthConfig";
import { AdminLoginForm } from "@/UI/Admin/AdminLoginForm";
import { ADMIN_CLIENT_ROUTES } from "@/Infrastructure/Routes/RouteRegistry";
import {
  CornerSprig,
  HeroBotanicalBranch,
  PottedBotanical,
} from "@/UI/Decorations/BotanicalPlants";
import { SparkleIcon } from "@/UI/Decorations/Icons";
import { HeroOrbits } from "@/UI/Decorations/Orbits";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect(ADMIN_CLIENT_ROUTES.dashboard);
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <HeroOrbits />
        <HeroBotanicalBranch className="top-14 left-3 opacity-[0.12]" />
        <CornerSprig className="top-14 right-4 opacity-[0.14]" />
        <PottedBotanical className="right-6 bottom-2 opacity-[0.12]" />
      </div>

      <header className="relative z-10 border-b border-rule bg-paper-header px-5 py-3">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center text-accent">
              <SparkleIcon />
            </span>
            <span className="font-display text-[1.25rem] text-ink">
              Portfolio <em className="font-serif italic">Studio</em>
            </span>
          </div>
          <Link
            href="/"
            className="font-mono text-[0.76rem] text-ink-soft underline decoration-1 underline-offset-4 hover:text-accent"
          >
            ← Back to Website
          </Link>
        </div>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <Suspense fallback={null}>
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
