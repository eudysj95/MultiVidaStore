import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Chequeo rápido de existencia para /producto/:id (solo el id, sin contenido).
// Devuelve false solo cuando el producto seguro que no existe; null si no se
// pudo verificar (fallar abierto y dejar que la página responda).
async function productoExiste(id: string): Promise<boolean | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  try {
    const res = await fetch(
      `${url}/rest/v1/products?id=eq.${encodeURIComponent(id)}&select=id&limit=1`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        cache: "no-store",
      }
    );
    // 400: el id no tiene el formato que acepta la columna -> no existe.
    if (res.status === 400) return false;
    if (!res.ok) return null;
    const rows: unknown = await res.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Producto inexistente: responder 404 antes de que arranque el streaming de
  // la página. Si no, Next.js ya mandó el shell con status 200 (soft 404).
  if (pathname.startsWith("/producto")) {
    const match = pathname.match(/^\/producto\/([^/]+)\/?$/);

    if (match) {
      let id: string;
      try {
        id = decodeURIComponent(match[1]);
      } catch {
        return NextResponse.rewrite(new URL("/_not-found", request.url));
      }

      const existe = await productoExiste(id);
      if (existe === false) {
        return NextResponse.rewrite(new URL("/_not-found", request.url));
      }
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Sin Supabase configurado (modo dev), no bloquear.
  if (!url || !key) {
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isLoginPage = pathname === "/admin/login";

  if (!isLoginPage && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/admin/login";
    return NextResponse.redirect(redirectUrl);
  }

  // Allowlist opcional: si ADMIN_EMAILS está definido, solo esos emails entran.
  const allowedEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

  if (!isLoginPage && user && allowedEmails.length > 0) {
    const email = user.email?.toLowerCase();
    if (!email || !allowedEmails.includes(email)) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin/login";
      redirectUrl.searchParams.set("error", "unauthorized");
      return NextResponse.redirect(redirectUrl);
    }
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/producto/:path*"],
};
