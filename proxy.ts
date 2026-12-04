import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// Pages need a session; /login and /register don't. API routes check auth themselves.
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isPublic = pathname.startsWith("/login") || pathname.startsWith("/register") || pathname.startsWith("/join") || pathname.startsWith("/forgot");
  if (!req.auth && !isPublic) return NextResponse.redirect(new URL("/login", req.url));
  if (req.auth && isPublic) return NextResponse.redirect(new URL("/", req.url));
});

export const config = {
  // Skip API routes, Next internals and public assets (models/, img/)
  matcher: ["/((?!api|_next/static|_next/image|models|img|favicon.ico).*)"],
};
