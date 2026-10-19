import {mkdir,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import {emailLayout} from '../src/lib/mail/template.ts';

const copy={
 confirmation:{es:['Confirma tu correo','Te queda un paso para entrar en gymindex. Confirma este correo y continúa donde lo dejaste.','Confirmar correo'],en:['Confirm your email','You are one step away from gymindex. Confirm your email to pick up where you left off.','Confirm email'],pt:['Confirme o seu email','Falta um passo para entrar no gymindex. Confirme o seu email para continuar de onde ficou.','Confirmar email']},
 recovery:{es:['Elige una nueva contraseña','Has solicitado recuperar el acceso a gymindex. Abre el enlace y elige una contraseña que solo tú conozcas.','Cambiar contraseña'],en:['Choose a new password','You requested access to your gymindex account. Open the link and choose a password only you know.','Reset password'],pt:['Escolha uma nova palavra-passe','Pediu para recuperar o acesso ao gymindex. Abra o link e escolha uma palavra-passe que só você conheça.','Alterar palavra-passe']},
 invite:{es:['Tu acceso a gymindex','Te han invitado a gymindex. Confirma tu correo y elige tu propia contraseña.','Activar mi acceso'],en:['Your gymindex account','You have been invited to gymindex. Confirm your email and choose your own password.','Activate my account'],pt:['O seu acesso ao gymindex','Recebeu um convite para o gymindex. Confirme o seu email e escolha a sua palavra-passe.','Ativar o meu acesso']},
 magic_link:{es:['Tu enlace para entrar','Usa este enlace personal para acceder a gymindex.','Entrar en gymindex'],en:['Your sign-in link','Use this personal link to sign in to gymindex.','Sign in to gymindex'],pt:['O seu link de acesso','Use este link pessoal para entrar no gymindex.','Entrar no gymindex']},
 email_change:{es:['Confirma el cambio de correo','Has solicitado cambiar el correo de tu cuenta de gymindex. Confirma el cambio para continuar.','Confirmar cambio'],en:['Confirm your email change','You requested a change to your gymindex email address. Confirm the change to continue.','Confirm change'],pt:['Confirme a alteração de email','Pediu para alterar o email da sua conta gymindex. Confirme a alteração para continuar.','Confirmar alteração']},
 reauthentication:{es:['Confirma que eres tú','Introduce este código en gymindex: TOKEN_PLACEHOLDER','Abrir gymindex'],en:['Confirm it is you','Enter this code in gymindex: TOKEN_PLACEHOLDER','Open gymindex'],pt:['Confirme a sua identidade','Introduza este código no gymindex: TOKEN_PLACEHOLDER','Abrir gymindex']},
};
const footer={es:'Este enlace es personal y solo puede utilizarse una vez. Si no has solicitado este correo, puedes ignorarlo. No compartas el enlace ni tu contraseña.',en:'This personal link can only be used once. If you did not request this email, ignore it. Never share the link or your password.',pt:'Este link é pessoal e só pode ser utilizado uma vez. Se não pediu este email, ignore-o. Não partilhe o link nem a sua palavra-passe.'};
await mkdir('supabase/templates',{recursive:true});
let config='';
for(const [kind,translations] of Object.entries(copy)){
 const html=['en','pt','es'].map((locale,i)=>{
  const [title,body,button]=translations[locale];
  let link='LINK_PLACEHOLDER';
  if(kind==='reauthentication')link='https://gymindex.app/'+locale+'/login';
  const note=kind==='reauthentication'?{es:'Este código es personal y solo puede utilizarse una vez. No lo compartas. Si no has solicitado este correo, puedes ignorarlo.',en:'This code is personal and can only be used once. Do not share it. If you did not request this email, ignore it.',pt:'Este código é pessoal e só pode ser utilizado uma vez. Não o partilhe. Se não pediu este email, ignore-o.'}[locale]:footer[locale];
  const rendered=emailLayout({locale,title,body,button,footer:note,link,origin:'https://gymindex.app'});
  return(i===0?'{{ if eq .Data.locale "en" }}':i===1?'{{ else if eq .Data.locale "pt" }}':'{{ else }}')+rendered;
 }).join('')+'{{ end }}';
 const type=kind==='confirmation'?'email':kind==='magic_link'?'magiclink':kind;
 // Resolve the fallback before entering href. Branching inside a URL makes Go's
 // contextual HTML escaper reject TokenHash as an ambiguous URL context.
 const redirect='{{ $redirect := .RedirectTo }}{{ if not $redirect }}{{ $redirect = printf "%s/es/auth/confirm?next=/es/app" .SiteURL }}{{ end }}';
 const confirmation=kind==='email_change'?'{{ .ConfirmationURL }}':`{{ $redirect }}&token_hash={{ .TokenHash }}&type=${type}`;
 await writeFile(`supabase/templates/${kind}.html`,redirect+html.replaceAll('LINK_PLACEHOLDER',confirmation).replaceAll('TOKEN_PLACEHOLDER','{{ .Token }}')+'\n');
 const subject=`{{ if eq .Data.locale "en" }}${translations.en[0]}{{ else if eq .Data.locale "pt" }}${translations.pt[0]}{{ else }}${translations.es[0]}{{ end }} | gymindex`;
 config+=`\n[auth.email.template.${kind}]\nsubject = '${subject}'\ncontent_path = "./supabase/templates/${kind}.html"\n`;
}
await writeFile('supabase/templates/config.snippet.toml',config);
// Raster version of the existing brand mark, with an opaque white background for email clients.
const svg='<svg xmlns="http://www.w3.org/2000/svg" width="336" height="76" viewBox="0 0 168 38"><rect width="168" height="38" fill="white"/><g fill="#17202b" transform="translate(0 3)"><path d="M3 7h11v8H3zM18 7h11v8H18zM3 19h11v8H3zM18 19h11v8H18zM14 3h4v26h-4z"/></g><text x="41" y="29" font-family="Arial,Helvetica,sans-serif" font-size="26" font-weight="700" letter-spacing="-1" fill="#17202b">gymindex<tspan fill="#2556ee">.</tspan></text></svg>';
await mkdir('public/images',{recursive:true});
await sharp(Buffer.from(svg)).png().toFile('public/images/email-logo.png');
console.log('Six multilingual Auth templates and the email logo generated.');
