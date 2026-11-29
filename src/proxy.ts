import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Touching getUser() refreshes the session cookie when the access token has expired.
  await supabase.auth.getUser();

  return response;
}

/**
 * The session refresh only matters where the site checks who you are. Public pages (home, free-lessons
 * list, curriculum, FAQ, policies) skip it entirely, so they are served as ready-made pages
 * with no server code running, which saves credits.
 */
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/learn/:path*",
    "/pricing",
    "/certificate",
    "/login",
    "/auth/:path*",
    "/api/:path*",
  ],
};
