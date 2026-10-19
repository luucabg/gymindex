import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile,readdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";

// This is PostgreSQL policy testing, not a substitute for Supabase Auth integration.
export async function database(through?:string) {
 const db=new PGlite({extensions:{pgcrypto}});
 await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth; create schema extensions;
 create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,banned_until timestamptz,raw_user_meta_data jsonb default '{}');
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
 create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;
 grant usage on schema public,auth to authenticated,anon;
 grant execute on all functions in schema auth to authenticated,anon;`);
 for(const file of (await readdir("supabase/migrations")).filter(f=>f.endsWith(".sql")&&(!through||f.split('_')[0]<=through)).sort()) await db.exec(await readFile(`supabase/migrations/${file}`,"utf8"));
 return db;
}
export async function identity(db:PGlite,email:string,verified=true){
 const id=randomUUID(),session=randomUUID();
 await db.query("insert into auth.users(id,email,email_confirmed_at) values($1,$2,$3)",[id,email,verified?new Date():null]);
 await db.query("insert into auth.sessions(id,user_id) values($1,$2)",[session,id]);
 return {id,session};
}
export async function asUser(db:PGlite,user:{id:string;session:string},aal="aal1"){
 await db.exec("reset role");
 await db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:user.id,session_id:user.session,aal})]);
 await db.exec("set role authenticated");
}
export async function createOrg(db:PGlite,name:string){const r=await db.query<{id:string}>("select public.create_organization($1,'ES','Europe/Madrid','es',array['BJJ']) as id",[name]);return r.rows[0].id;}
export async function location(db:PGlite,org:string,name:string,zone="Europe/Madrid"){
 const id=randomUUID();await db.query("select public.save_location($1,$2,$3,$4)",[org,id,name,zone]);return id;
}
