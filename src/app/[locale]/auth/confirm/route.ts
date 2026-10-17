import { NextResponse, type NextRequest } from "next/server";
import { createClient, appOrigin } from "@/lib/auth/server";
import { safeReturnPath } from "@/lib/auth/redirect";
import { isLocale } from "@/content/public-site";

export async function GET(request: NextRequest, {params}: {params:Promise<{locale:string}>}) {
  const {locale}=await params;
  if (!isLocale(locale)) return new Response(null,{status:404});
  const db=await createClient();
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
  const result=code ? await db.auth.exchangeCodeForSession(code) : token_hash && (type==="email" || type==="recovery")
    ? await db.auth.verifyOtp({token_hash,type}) : {error:true};
  const destination=result.error ? `/${locale}/login?link=expired&next=${encodeURIComponent(next)}` : type==="recovery" ? `/${locale}/set-password?next=${encodeURIComponent(next)}` : next;
  const response=NextResponse.redirect(new URL(destination,appOrigin()));
  response.headers.set("Cache-Control","private, no-store");
  response.headers.set("Referrer-Policy","no-referrer");
  return response;
}
