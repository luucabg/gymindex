import {randomBytes,createHash} from 'node:crypto';
import {NextRequest,NextResponse} from 'next/server';
import {appOrigin,createClient} from '@/lib/auth/server';
import {squareConfig} from '@/lib/payments/square-config';
import {squareOAuthUrl} from '@/lib/payments/square-sandbox';
export const dynamic='force-dynamic';
export async function POST(request:NextRequest){
 if(request.headers.get('origin')!==appOrigin())return new NextResponse(null,{status:403});
 try{
  const config=squareConfig(),form=await request.formData(),entity=String(form.get('entity')||''),locale=String(form.get('locale')||'es');
  if(!/^[a-f0-9-]{36}$/.test(entity)||!['es','en','pt'].includes(locale))throw new Error();
  const db=await createClient(),state=randomBytes(32).toString('hex');
  const saved=await db.rpc('start_square_oauth',{p_entity:entity,p_hash:createHash('sha256').update(state).digest('hex'),p_locale:locale});if(saved.error)throw new Error();
  const response=NextResponse.json({url:squareOAuthUrl(config.applicationId,state,config.redirectUri,config.environment),environment:config.environment});
  response.cookies.set('gymindex_square_oauth',state,{httpOnly:true,sameSite:'lax',secure:appOrigin().startsWith('https:'),path:'/api/square/oauth',maxAge:600});
  response.headers.set('Cache-Control','no-store');response.headers.set('Referrer-Policy','no-referrer');return response;
 }catch{return new NextResponse('Square no está disponible. Vuelve a los ajustes de cobros.',{status:400,headers:{'Cache-Control':'no-store'}});}
}
