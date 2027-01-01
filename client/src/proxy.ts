import { NextResponse, type NextRequest } from "next/server";

const STATIC_FILE_PATTERN = /\.[^/]+$/;

export function resolveLowercasePathname(pathname: string): string | null {
  if (
    !pathname ||
    pathname === "/" ||
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/_vercel/") ||
    STATIC_FILE_PATTERN.test(pathname)
  ) {
    return null;
  }

  const lowered = pathname.toLowerCase();
  return lowered !== pathname ? lowered : null;
}

export function proxy(request: NextRequest) {
  const lowered = resolveLowercasePathname(request.nextUrl.pathname);
  if (!lowered) {
    return NextResponse.next();
  }

  const targetUrl = request.nextUrl.clone();
  targetUrl.pathname = lowered;
  return NextResponse.redirect(targetUrl, 308);
}

export const config = {
  matcher: ["/((?!api/|_next/|_vercel/|.*\\..*).*)"],
};
