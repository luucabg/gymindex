import { NextResponse, type NextRequest } from "next/server";
import { authConfigured,createClient,appOrigin } from "@/lib/auth/server";
import { safeReturnPath } from "@/lib/auth/redirect";
import { isLocale } from "@/content/public-site";

export async function GET(request: NextRequest, {params}: {params:Promise<{locale:string}>}) {
  const {locale}=await params;
  if (!isLocale(locale)) return new Response(null,{status:404});
  const code=request.nextUrl.searchParams.get("code");
  const token_hash=request.nextUrl.searchParams.get("token_hash");
  const type=request.nextUrl.searchParams.get("type");
  const next=safeReturnPath(request.nextUrl.searchParams.get("next"),locale);
  // GET is deliberately non-consuming: mailbox scanners may prefetch links.
  if(token_hash&&type&&['email','recovery','invite','magiclink','email_change'].includes(type)){
    const destination=new URL(`/${locale}/auth/verify`,appOrigin());
    destination.searchParams.set('token_hash',token_hash);destination.searchParams.set('type',type);destination.searchParams.set('next',next);
    return NextResponse.redirect(destination,{headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
  }
  const returnQuery=`next=${encodeURIComponent(next)}`;
  let destination=`/${locale}/login?link=expired&${returnQuery}`;
  if(code){
    if(!authConfigured())destination=`/${locale}/login?${returnQuery}`;
    else {
      const db=await createClient();
      const {error}=await db.auth.exchangeCodeForSession(code);
      if(!error)destination=type==="recovery"?`/${locale}/set-password?${returnQuery}`:next;
    }
  }
  const response=NextResponse.redirect(new URL(destination,appOrigin()));
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("Referrer-Policy","no-referrer");
  return response;
}
