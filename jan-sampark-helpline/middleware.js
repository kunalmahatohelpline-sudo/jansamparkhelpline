// Protects the case desk, admin panel and citizen media. Staff sign in at /admin/login
// (or with the browser's username/password box). Logins come from DESK_USERS,
// e.g. DESK_USERS="kunal:long-password-1,priya:long-password-2".
import { NextResponse } from "next/server";
import { STAFF_COOKIE, readStaffToken, checkPassword } from "./lib/staff.js";

export const config = { matcher: ["/desk/:path*", "/admin/:path*", "/api/media/:path*"] };

export async function middleware(req) {
  const { pathname, search } = req.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  let user = await readStaffToken(req.cookies.get(STAFF_COOKIE)?.value);
  const auth = req.headers.get("authorization") || "";
  if (!user && auth.startsWith("Basic ")) {
    const decoded = atob(auth.slice(6));
    const i = decoded.indexOf(":");
    if (checkPassword(decoded.slice(0, i), decoded.slice(i + 1))) user = decoded.slice(0, i);
  }
  if (user) {
    const headers = new Headers(req.headers);
    headers.set("x-desk-user", user);
    return NextResponse.next({ request: { headers } });
  }
  if (pathname.startsWith("/api/")) return new NextResponse("Login required", { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}
