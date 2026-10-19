import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {database,identity,asUser,createOrg,location} from './harness.ts';

test('platform search finds academies beyond 200, paginates without duplicates and requires MFA',async()=>{
 const db=await database();try{
 const admin=await identity(db,'platform-search@example.test'),owner=await identity(db,'academy-owner@example.test');
 await db.query('insert into public.platform_roles(user_id) values($1)',[admin.id]);
 await db.exec("with academies as (insert into public.organizations(name,country,created_at) select 'Ficticia '||lpad(n::text,3,'0'),'ES',now()+n*interval '1 second' from generate_series(1,225) n returning id) insert into public.saas_accounts(organization_id) select id from academies");
 const id=(await db.query<{id:string}>("select id from public.organizations where name='Ficticia 001'")).rows[0].id;
 await db.query("insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,'owner')",[id,owner.id]);
 const get=async(q='',page=0,selected:string|null=null)=>(await db.query<{v:{total:number;items:{organization_id:string;name:string}[];selected:{organization_id:string}|null}}>('select public.platform_academy_page($1,$2,$3) v',[q,page,selected])).rows[0].v;
 await asUser(db,admin);await assert.rejects(get(),/access_denied/);
 await asUser(db,admin,'aal2');assert.equal((await get('Ficticia 001')).items[0].organization_id,id);
 assert.equal((await get('academy-owner@example.test')).total,1);
 assert.equal((await get('%')).total,0);assert.equal((await get('',0,id)).selected?.organization_id,id);
 const found:string[]=[];for(let page=0;page<9;page++){const result=await get('',page);assert.equal(result.total,225);assert.equal(result.items.length,25);found.push(...result.items.map(o=>o.organization_id));}
 assert.equal(new Set(found).size,225);assert.equal((await get('',999)).items.length,0);
 await asUser(db,owner,'aal2');await assert.rejects(get('Ficticia 001'),/access_denied/);
 await db.exec('reset role;set role anon');await assert.rejects(get(),/permission denied/);
 }finally{await db.close();}
});

test('inventory buyers stay within staff location scope and retries cannot change the pupil',async()=>{
 const db=await database();try{
 const owner=await identity(db,'buyer-owner@example.test'),manager=await identity(db,'buyer-manager@example.test'),teacher=await identity(db,'buyer-teacher@example.test'),other=await identity(db,'buyer-other@example.test');
 await asUser(db,owner);const org=await createOrg(db,'Material de prueba'),a=await location(db,org,'Norte'),b=await location(db,org,'Centro'),student=randomUUID(),second=randomUUID(),variant=randomUUID();
 await db.query("select public.save_student($1,$2,$3,'Alex comprador','BJJ','',false)",[org,a,student]);
 await db.query("select public.save_student($1,$2,$3,'Alex otra sede','BJJ','',true)",[org,b,second]);
 await db.query("select public.create_stock_product($1,$2,'Kimono','Standard','',5000,$3,2)",[org,variant,a]);
 await db.exec('reset role');for(const [user,role] of [[manager,'manager'],[teacher,'instructor']] as const){await db.query('insert into public.organization_memberships(organization_id,user_id,role) values($1,$2,$3)',[org,user.id,role]);await db.query('insert into public.staff_location_scopes values($1,$2,$3)',[org,user.id,a]);}
 const buyers=async(loc:string)=>(await db.query<{id:string}>('select * from public.stock_buyer_options($1,\'Alex\')',[loc])).rows;
 await asUser(db,manager);assert.deepEqual((await buyers(a)).map(s=>s.id),[student]);await assert.rejects(buyers(b),/access_denied/);
 const order=randomUUID();for(let i=0;i<2;i++)await db.query('select public.reserve_stock($1,$2,$3,$4,$5,1)',[order,org,a,variant,student]);
 await assert.rejects(db.query('select public.reserve_stock($1,$2,$3,$4,null,1)',[order,org,a,variant]),/idempotency_conflict/);
 await assert.rejects(db.query('select public.reserve_stock($1,$2,$3,$4,$5,1)',[randomUUID(),org,a,variant,second]),/foreign key/);
 assert.equal((await db.query<{reserved:number}>('select reserved from public.stock_levels where variant_id=$1',[variant])).rows[0].reserved,1);
 for(const user of [teacher,other]){await asUser(db,user);await assert.rejects(buyers(a),/access_denied/);}
 }finally{await db.close();}
});
