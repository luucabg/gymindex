import "server-only";
import {cache} from "react";
import type {SupabaseClient} from "@supabase/supabase-js";
import type {Database} from "@/lib/db/database.types";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import type { Locale } from "@/content/public-site";

export type Organization = { id:string; slug:string; name:string; country:string; timezone:string; locale:Locale; disciplines:string[]; created_at:string; logo_id?:string|null };
export type Location = { id:string; organization_id:string; name:string; timezone:string; active:boolean; profile_photo_id?:string|null; payment_grace_days?:number };
export type Role = "owner" | "admin" | "manager" | "instructor";
export type Membership = { organization_id:string; user_id:string; role:Role; status:string };
export type Student = { id:string; organization_id:string; location_id:string; name:string; discipline:string; grade:string; active:boolean; created_at:string; photo_id?:string|null };
export type Session = { id:string; organization_id:string; location_id:string; title:string; discipline:string; starts_at:string; duration_minutes:number; status:"scheduled"|"completed"|"cancelled"; schedule_id:string|null; schedule_exception:boolean; reminder_minutes:number; photo_status:"pending"|"uploaded"|"skipped"|"manual" };
export type Attendance = { student_id:string; session_id:string; present:boolean; updated_at:string };
export type SaasAccount = { status:string; trial_ends_at:string; current_period_end:string|null; pilot_ends_at:string|null; payment_grace_ends_at:string|null };
export type Onboarding = {organization_id:string; step:number; team_size:string|null; student_range:string|null; priorities:string[]; completed_at:string|null};

export function checked<R extends {data:unknown;error:{code?:string}|null}>(result:R): NonNullable<R['data']> {
  if(result.error) throw new Error(`Database operation failed (${result.error.code || "unavailable"})`);
  if(result.data == null) throw new Error("Expected database result");
  return result.data as NonNullable<R['data']>;
}

export function completed(result:{error:unknown}){if(result.error)throw new Error('Database operation failed');}

export const organizationContext=cache(async function organizationContext(locale:Locale,slug:string) {
  const {db,user}=await requireUser(locale);
  const org=optional(await db.from("organizations").select("*").eq("slug",slug).maybeSingle<Organization>());
  if(!org) notFound();
  // Independent reads retain RLS and share the authenticated user's client.
  const [membership,organizations,locations,subscription,retention]=await Promise.all([
    db.from("organization_memberships").select("*").eq("organization_id",org.id).eq("user_id",user.id).eq("status","active").maybeSingle<Membership>(),
    memberOrganizations(db,user.id),
    db.from("locations").select("*").eq("organization_id",org.id).eq("active",true).order("created_at").order("id").returns<Location[]>(),
    db.from("saas_accounts").select("status,trial_ends_at,current_period_end,pilot_ends_at,payment_grace_ends_at").eq("organization_id",org.id).single<SaasAccount>(),
    db.from('trial_retention').select('delete_after,state').eq('organization_id',org.id).maybeSingle(),
  ]);
  const member=optional(membership);
  if(!member) notFound();
  const saas=checked(subscription);
  const expiry=saas.status==="trialing"?saas.trial_ends_at:saas.status==="pilot"?saas.pilot_ends_at:saas.status==="active"?saas.current_period_end:saas.status==="past_due"?saas.payment_grace_ends_at:null;
  return {db,user,org,member,locations:checked(locations),organizations,saas,retention:optional(retention),writable:Boolean(expiry&&new Date(expiry)>new Date())};
});
export type OrganizationContext = Awaited<ReturnType<typeof organizationContext>>;

export function optional<T>(result:{data:T|null;error:{code?:string}|null}):T|null {
  if(result.error) throw new Error(`Database operation failed (${result.error.code || "unavailable"})`);
  return result.data;
}

export async function memberOrganizations(db:SupabaseClient<Database>,userId:string):Promise<Organization[]>{
 const memberships=checked(await db.from("organization_memberships").select("organization_id").eq("user_id",userId).eq("status","active"));
 if(!memberships.length)return[];
 return checked(await db.from("organizations").select("*").in("id",memberships.map(m=>m.organization_id)).order("name").returns<Organization[]>());
}
