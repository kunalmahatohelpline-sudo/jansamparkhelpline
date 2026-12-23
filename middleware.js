// Password protection for the case desk and media. Staff logins come from DESK_USERS,
// e.g. DESK_USERS="kunal:long-password-1,priya:long-password-2".
import { NextResponse } from "next/server";

export const config = { matcher: ["/desk/:path*", "/api/media/:path*"] };

function users() {
  return Object.fromEntries(
    (process.env.DESK_USERS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((pair) => {
        const i = pair.indexOf(":");
        return [pair.slice(0, i), pair.slice(i + 1)];
      })
  );
}

export function middleware(req) {
  const list = users();
  const auth = req.headers.get("authorization") || "";
  if (auth.startsWith("Basic ")) {
    const decoded = atob(auth.slice(6));
    const i = decoded.indexOf(":");
    const user = decoded.slice(0, i);
    const pass = decoded.slice(i + 1);
    if (user && list[user] && list[user] === pass) {
      const headers = new Headers(req.headers);
      headers.set("x-desk-user", user);
      return NextResponse.next({ request: { headers } });
    }
  }
  return new NextResponse(Object.keys(list).length ? "Login required" : "Set DESK_USERS to enable the desk", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Case desk"' },
  });
}
