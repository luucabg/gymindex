"use server";
import {randomBytes,createHash} from 'node:crypto';
import QRCode from 'qrcode';
import {requireUser,appOrigin} from '@/lib/auth/server';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
export type PayerLinkState={error?:string;url?:string;qr?:string;revoked?:boolean};
export async function payerLinkAction(_:PayerLinkState,form:FormData):Promise<PayerLinkState>{
 const raw=String(form.get('locale')),locale=isLocale(raw)?raw:'es';const {db}=await requireUser(locale);
 try{
  const contract=String(form.get('contract_id'));
  if(form.get('operation')==='revoke'){
   const result=await db.rpc('revoke_payer_links',{p_contract:contract});if(result.error)throw result.error;return{revoked:true};
  }
  const token=randomBytes(32).toString('hex');
  const result=await db.rpc('issue_payer_link',{p_contract:contract,p_hash:createHash('sha256').update(token).digest('hex')});if(result.error)throw result.error;
  const url=`${appOrigin()}/${locale}/pay#${token}`;
  return{url,qr:await QRCode.toDataURL(url,{width:256,margin:2,errorCorrectionLevel:'M'})};
 }catch{return{error:tr(locale,'No se ha creado el enlace. Comprueba tus permisos y espera un minuto antes de reintentar.','Link unavailable. Check your permissions and wait a minute before retrying.','Não foi possível criar o link. Verifique as permissões e aguarde um minuto antes de tentar novamente.')}}
}
