import type {NextRequest} from 'next/server';
import {apiUser,apiError} from '@/lib/auth/api';
import {studentHome,sportsHistory} from '@/modules/student-account/data';
import {collectSportsHistory} from '@/modules/student-account/export';

export const dynamic='force-dynamic';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};

export async function GET(request:NextRequest){
 try{
  const {db}=await apiUser(request,false);
  const home=await studentHome(db);
  const history=await collectSportsHistory(page=>sportsHistory(db,page));
  if('error' in history){
   const large=history.error==='too_large';
   return Response.json({error:large?'export_too_large_contact_support':'history_changed'},{status:large?413:409,headers});
  }
  return Response.json({
   exported_at:new Date().toISOString(),source:'gymindex',
   academies:home.academies,archives:home.archives,history:history.items
  },{headers:{...headers,'Content-Disposition':'attachment; filename="gymindex-sports-history.json"'}});
 }catch(error){
  if(error instanceof Error&&['unauthorized','not_configured'].includes(error.message))return apiError(error);
  return Response.json({error:'export_unavailable'},{status:503,headers});
 }
}
