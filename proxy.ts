import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { isJwtExpired } from "@/lib/jwt";

const PUBLIC_EXACT_PATHS = new Set(["/", "/privacy", "/terms"]);
const PUBLIC_PREFIXES = ["/login", "/register", "/forgot-password"];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_EXACT_PATHS.has(pathname)) return true;
  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function redirectToLogin(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL("/login", request.url);
  const requestedPath = `${pathname}${search}`;
  if (requestedPath && requestedPath !== "/login") {
    loginUrl.searchParams.set("callbackUrl", requestedPath);
  }
  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token?.accessToken || token.error === "RefreshAccessTokenError") {
    return redirectToLogin(request);
  }

  // If the 15-min backend access token is expired and there is no refresh_token
  // cookie available to rotate it, send the user straight to /login immediately.
  const hasRefreshCookie = Boolean(request.cookies.get("refresh_token")?.value);
  if (isJwtExpired(token.accessToken) && !hasRefreshCookie) {
    return redirectToLogin(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|icon\\.svg|apple-icon|favicon\\.ico|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
