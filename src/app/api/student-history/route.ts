import {createClient} from '@/lib/auth/server';
import {studentHome,sportsHistory,type SportsRecord} from '@/modules/student-account/data';
export const dynamic='force-dynamic';
export async function GET(){
 const db=await createClient(),{data:{user}}=await db.auth.getUser();
 if(!user?.email_confirmed_at)return new Response(null,{status:401,headers:{'Cache-Control':'private, no-store'}});
 const home=await studentHome(db),items:SportsRecord[]=[];
 // Each page rechecks personal ownership, including independently retained records.
 for(let page=0;page<1000;page++){
  const history=await sportsHistory(db,page);items.push(...history.items);
  if((page+1)*30>=history.total)return Response.json({exported_at:new Date().toISOString(),source:'gymindex',academies:home.academies,archives:home.archives,history:items},{headers:{'Content-Disposition':'attachment; filename="gymindex-sports-history.json"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }
 return Response.json({error:'export_too_large_contact_support'},{status:413,headers:{'Cache-Control':'private, no-store'}});
}
