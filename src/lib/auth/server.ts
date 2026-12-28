import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { safeReturnPath } from './redirect';
import { redirect } from "next/navigation";
import type { Locale } from "@/content/public-site";
import type { Database } from "@/lib/db/database.types";

export function authConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export async function createClient() {
  if (!authConfigured()) throw new Error("auth_not_configured");
  const store = await cookies();
  return createServerClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.APP_URL?.startsWith("https://") ?? false },
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try { values.forEach(({ name, value, options }) => store.set(name, value, options)); }
        catch { /* Server components are read-only; proxy refreshes the session. */ }
      },
    },
  });
}

export async function requireUser(locale: Locale, returnTo?: string) {
  const login = `/${locale}/login` + (returnTo ? '?next=' + encodeURIComponent(safeReturnPath(returnTo, locale)) : '');
  if (!authConfigured()) redirect(login);
  const db = await createClient();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user?.email_confirmed_at) redirect(login);
  return { db, user };
}

export function appOrigin() {
  const configured = process.env.APP_URL || "http://127.0.0.1:3000";
  return new URL(configured).origin;
}
