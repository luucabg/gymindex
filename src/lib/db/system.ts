import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Only verified file finalization, capability-scoped payer/consent RPCs and durable jobs may use this client.
// Normal application requests use auth/server.ts and are subject to RLS.
export function systemClient() {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SECRET_KEY;
  if(!url||!key)throw new Error("system_integration_not_configured");
  return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
