import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL, supabaseReady } from "@/lib/supabase/env";

// Refreshes the Supabase session cookie and sends signed-out visitors to login.
export async function proxy(request: NextRequest) {
  // No database settings: nobody can be checked, so nothing opens.
  if (!supabaseReady()) {
    return new NextResponse("Сайт хараахан бэлэн болоогүй байна.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    SUPABASE_URL,
    SUPABASE_PUBLIC_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  // Checks the token's signature here instead of asking Supabase on every request.
  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;
  const isProtected = ["/kid", "/parent", "/admin", "/margad"].some((p) => path === p || path.startsWith(p + "/"));
  if (!data && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = path === "/kid" || path.startsWith("/kid/") ? "/kid-login" : "/login";
    url.search = path === "/margad" || path.startsWith("/margad/") ? `?next=${encodeURIComponent(path)}` : "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  // Pictures and games must not pass through here: a page has dozens, and each would wait for a sign-in check.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|emoji/|games/|api/).*)"],
};
