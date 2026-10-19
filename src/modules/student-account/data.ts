import 'server-only';
import type {Database} from '@/lib/db/database.types';
import type {SupabaseClient} from '@supabase/supabase-js';
import {checked} from '@/modules/core/data';
export type Sport={discipline:string;grade:string;degrees:number;color:string|null;since:string|null;active:boolean};
export type StudentAcademy={student_id:string;organization_id:string;academy:string;location:string;name:string;active:boolean;linked_at:string;sports:Sport[]};
export type StudentHome={enabled:boolean;academies:StudentAcademy[];shares:{source:string;target:string;expires:string}[]};
export type SportsRecord={id:number;student_id:string;academy:string;location:string;discipline:string;grade:string;degrees:number;color:string|null;effective_on:string|null;recorded_at:string;professor:string|null;confirmed_at:string|null};
export type SportsHistory={total:number;items:SportsRecord[]};
export type AccountStatus={adult:boolean;linked:boolean;invitations:{id:string;email:string;status:string;expires:string}[]};
export async function studentHome(db:SupabaseClient<Database>){return checked(await db.rpc('student_account_home')) as unknown as StudentHome;}
export async function sportsHistory(db:SupabaseClient<Database>,page=0,target?:string){return checked(await db.rpc('student_sports_history',{p_page:page,p_target:target||null})) as unknown as SportsHistory;}
