import {createHash,timingSafeEqual} from 'node:crypto';
import {NextRequest,NextResponse} from 'next/server';
import {appOrigin,createClient} from '@/lib/auth/server';
import {systemClient} from '@/lib/db/system';
import {squareConfig} from '@/lib/payments/square-config';
import {squareIdentity,squareOAuthToken} from '@/lib/payments/square-sandbox';
import {sealSquareSecret,squareSecretContext} from '@/lib/payments/square-secrets';
export const dynamic='force-dynamic';
export async function GET(request:NextRequest){
 let destination='/es/app';
 try{
  const config=squareConfig(),state=request.nextUrl.searchParams.get('state')||'',cookie=request.cookies.get('gymindex_square_oauth')?.value||'';
  if(!/^[a-f0-9]{64}$/.test(state)||!/^[a-f0-9]{64}$/.test(cookie)||!timingSafeEqual(Buffer.from(state),Buffer.from(cookie)))throw new Error();
  const db=await createClient(),consumed=await db.rpc('consume_square_oauth',{p_hash:createHash('sha256').update(state).digest('hex')});
  if(consumed.error||!consumed.data)throw new Error();
  const context=consumed.data as {id:string;entity:string;country:string;locale:string;slug:string;environment?:string;application_id?:string};
  if((context.environment||'sandbox')!==config.environment||config.environment==='live'&&context.application_id!==config.applicationId)throw new Error();
  destination=`/${context.locale}/app/o/${encodeURIComponent(context.slug)}/payments?setup=collections&square=error&billing_entity=${encodeURIComponent(context.entity)}`;
  const code=request.nextUrl.searchParams.get('code');if(!code||code.length>4096||request.nextUrl.searchParams.has('error'))throw new Error();
  const tokens=await squareOAuthToken(config.applicationId,config.secret,{code,redirectUri:config.redirectUri},fetch,config.environment);
  const identity=await squareIdentity(config.applicationId,tokens.merchant_id,tokens.access_token,fetch,config.environment);
  if(identity.country!==context.country)throw new Error();
  const saved=await systemClient().rpc('complete_square_oauth',{p_state:context.id,p_merchant:tokens.merchant_id,p_country:identity.country,p_locations:identity.locations,p_tokens:sealSquareSecret(JSON.stringify({access_token:tokens.access_token,refresh_token:tokens.refresh_token}),squareSecretContext(context.entity,'oauth',config.environment,config.applicationId),config.key),p_expires:tokens.expires_at});
  if(saved.error)throw new Error();
  destination=destination.replace('&square=error','&square=connected');
 }catch{/* Never echo provider responses, codes, state or credentials. */}
 const response=NextResponse.redirect(new URL(destination,appOrigin()),303);
 response.cookies.set('gymindex_square_oauth','',{httpOnly:true,sameSite:'lax',secure:appOrigin().startsWith('https:'),path:'/api/square/oauth',maxAge:0});
 response.headers.set('Cache-Control','no-store');response.headers.set('Referrer-Policy','no-referrer');return response;
}
