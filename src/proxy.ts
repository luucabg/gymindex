import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {squareEndpoints} from './lib/payments/square-environment';
import {squareConfigured,squareConfig} from './lib/payments/square-config';

export async function proxy(request: NextRequest) {
  if (/^\/(es|en|pt)\/consent$/.test(request.nextUrl.pathname)) {
    const response=NextResponse.next();
    response.headers.set('Cache-Control','private, no-store');
    response.headers.set('Referrer-Policy','no-referrer');
    response.headers.set('X-Frame-Options','DENY');
    return response;
  }
  if (/^\/(es|en|pt)\/pay$/.test(request.nextUrl.pathname)) {
    const nonce = Buffer.from(crypto.randomUUID()).toString('base64');
    const endpoints=squareEndpoints[squareConfigured()?squareConfig().environment:'sandbox'];
    const csp = ["default-src 'self'", `script-src 'self' 'nonce-${nonce}' ${endpoints.sdk} ${process.env.NODE_ENV === 'development' ? "'unsafe-eval'" : ''}`,
      `frame-src 'self' ${endpoints.sdk} ${endpoints.payments}`, `connect-src 'self' ${endpoints.sdk} ${endpoints.pci} https://o160250.ingest.sentry.io`,
      `style-src 'self' 'unsafe-inline' ${endpoints.sdk}`, "font-src 'self' https://square-fonts-production-f.squarecdn.com https://d1g145x70srn7h.cloudfront.net https://cash-f.squarecdn.com",
      `img-src 'self' data: blob: ${endpoints.sdk}`, "object-src 'none'", "base-uri 'self'", "frame-ancestors 'none'", `form-action 'self' ${endpoints.payments}`].join('; ');
    const headers = new Headers(request.headers);
    headers.set('Content-Security-Policy', csp);
    const paymentResponse = NextResponse.next({request: {headers}});
    paymentResponse.headers.set('Content-Security-Policy', csp);
    paymentResponse.headers.set('Cache-Control', 'private, no-store');
    return paymentResponse;
  }
  let response = NextResponse.next({ request });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return response;
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.APP_URL?.startsWith("https://") ?? false },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await db.auth.getUser();
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export const config = { matcher: ["/:locale/consent", "/:locale/pay", "/:locale/login", "/:locale/register", "/:locale/forgot-password", "/:locale/set-password", "/:locale/auth/:path*", "/:locale/onboarding", "/:locale/invite", "/:locale/student-invite", "/:locale/training/:path*", "/:locale/app/:path*", "/:locale/platform/:path*"] };
