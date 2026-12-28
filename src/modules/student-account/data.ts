import 'server-only';
import type {Database} from '@/lib/db/database.types';
import type {SupabaseClient} from '@supabase/supabase-js';
import {checked} from '@/modules/core/data';
export type Sport={discipline:string;grade:string;degrees:number;color:string|null;since:string|null;active:boolean};
export type StudentAcademy={student_id:string;organization_id:string;academy:string;location:string;name:string;active:boolean;linked_at:string;sports:Sport[]};
export type SportsArchive={student_id:string;organization_id:string;academy:string;location:string;accepted_at:string;frozen_at:string|null;records:number};
export type StudentHome={enabled:boolean;academies:StudentAcademy[];archives:SportsArchive[];shares:{source:string;target:string;expires:string}[]};
export type SportsRecord={id:number;student_id:string;academy:string;location:string;discipline:string;grade:string;degrees:number;color:string|null;grade_federation:string|null;effective_on:string|null;recorded_at:string;professor:string|null;confirmed_at:string|null;captured_at:string|null;frozen_at:string|null;withdrawn_at:string|null};
export type SportsHistory={total:number;items:SportsRecord[]};
export type AccountStatus={adult:boolean;linked:boolean;invitations:{id:string;email:string;status:string;expires:string}[]};
export async function studentHome(db:SupabaseClient<Database>){return checked(await db.rpc('student_account_home')) as unknown as StudentHome;}
export async function sportsHistory(db:SupabaseClient<Database>,page=0,target?:string){return checked(await db.rpc('student_sports_history',{p_page:page,p_target:target||null})) as unknown as SportsHistory;}
export type StudentAttendance={
 academies:{id:string;name:string}[];
 total:number;
 present:number;
 absent:number;
 cancelled:number;
 items:{
  student_id:string;session_id:string;title:string;discipline:string;
  starts_at:string;duration_minutes:number;session_status:string;present:boolean;
  academy:string;location:string;timezone:string;
 }[];
};
export async function studentAttendance(db:SupabaseClient<Database>,page=0,academy?:string){
 return checked(await db.rpc('student_attendance',{p_page:page,p_academy:academy||null})) as unknown as StudentAttendance;
}
