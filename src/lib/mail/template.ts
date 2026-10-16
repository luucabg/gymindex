export const escapeHtml=(value:string)=>value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);

export function billingTemplate(template:string,payload:Record<string,unknown>,origin:string){
 const locale=payload.locale==='en'?'en':payload.locale==='pt'?'pt':'es',index=locale==='en'?1:locale==='pt'?2:0;
 let title:string,body:string;
 if(template==='payer_code'){
  if(typeof payload.code!=='string'||!/^\d{6}$/.test(payload.code))throw new Error('invalid_template');
  title=['Tu código de verificación','Your verification code','O seu código de verificação'][index];
  body=[`Código: ${payload.code}\n\nVálido durante 10 minutos para gestionar tu cuota en ${payload.academy}. No compartas este código. Si no lo has solicitado, ignora este correo.`,`Code: ${payload.code}\n\nValid for 10 minutes to manage your membership at ${payload.academy}. Do not share this code. If you did not request it, ignore this email.`,`Código: ${payload.code}\n\nVálido durante 10 minutos para gerir a quota em ${payload.academy}. Não partilhe este código. Se não o pediu, ignore este email.`][index];
 }else if(template==='cancellation_receipt'){
  const received=new Date(String(payload.received_at));if(!Number.isFinite(received.valueOf()))throw new Error('invalid_template');
  const time=new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:'UTC'}).format(received);
  title=['Hemos recibido tu baja','Cancellation notice received','Recebemos o seu cancelamento'][index];
  body=[`Recibida el ${time} UTC.\nSin renovación desde ${payload.effective_on}.\nLos períodos pagados se conservan. La academia revisará cualquier ajuste que corresponda.\nReferencia: ${payload.notice_id}`,`Received on ${time} UTC.\nNo renewal from ${payload.effective_on}.\nPaid periods are preserved. Your academy will review any applicable adjustment.\nReference: ${payload.notice_id}`,`Recebido em ${time} UTC.\nSem renovação a partir de ${payload.effective_on}.\nOs períodos pagos são preservados. A academia analisará os ajustes aplicáveis.\nReferência: ${payload.notice_id}`][index];
 }else if(template==='billing_digest'){
  title=['Cobros que requieren atención','Billing needs attention','Cobranças que requerem atenção'][index];
  body=['Hay incidencias pendientes en tu equipo. Consulta el panel para revisar cuotas vencidas, bajas y asistencias sin cobertura.','Your team has outstanding issues. Open the dashboard to review overdue fees, cancellations and attendance without coverage.','Existem ocorrências pendentes na sua equipa. Consulte o painel para rever quotas vencidas, cancelamentos e presenças sem cobertura.'][index];
 }else throw new Error('invalid_template');
 const button=['Abrir gymindex','Open gymindex','Abrir gymindex'][index],link=`${new URL(origin).origin}/${locale}/${template==='billing_digest'?'app':'pay'}`;
 return{subject:title,text:`${title}\n\n${body}`,html:emailLayout({locale,title,body,button,link,footer:'gymindex',origin:new URL(origin).origin})};
}

// Inline styles and presentation tables work in email clients without JavaScript or web fonts.
export function emailLayout({locale,title,body,button,link,footer,origin}:{locale:string;title:string;body:string;button:string;link:string;footer:string;origin:string}) {
 return `<!doctype html><html lang="${escapeHtml(locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(title)}</title></head><body style="margin:0;padding:0;background:#f4f5f7;color:#17202b;font-family:Arial,Helvetica,sans-serif"><div style="display:none;max-height:0;overflow:hidden">${escapeHtml(title)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#fff;border:1px solid #e3e7ed;border-radius:16px"><tr><td style="padding:32px 32px 24px"><img src="${escapeHtml(origin)}/images/email-logo.png" width="168" height="38" alt="gymindex" style="display:block;border:0;width:168px;height:38px"><h1 style="font-size:27px;line-height:1.2;letter-spacing:-0.6px;margin:32px 0 18px">${escapeHtml(title)}</h1><p style="font-size:16px;line-height:1.6;margin:0 0 26px;white-space:pre-line">${escapeHtml(body)}</p><table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#2556ee" style="border-radius:8px"><a href="${escapeHtml(link)}" style="display:inline-block;padding:16px 24px;color:#fff;text-decoration:none;font-size:16px;font-weight:bold">${escapeHtml(button)}</a></td></tr></table><p style="color:#647082;font-size:13px;line-height:1.6;margin:26px 0 0">${escapeHtml(footer)}</p></td></tr><tr><td style="padding:20px 32px;border-top:1px solid #edf0f4;color:#647082;font-size:12px">gymindex.app</td></tr></table></td></tr></table></body></html>`;
}

export function invitationTemplate(locale:string,link:string,academy='gymindex',role='instructor',expires?:string){
 const language=locale==='en'?'en':locale==='pt'?'pt':'es';
 const roles:Record<string,string[]>={owner:['propietario','owner','proprietário'],admin:['administrador','administrator','administrador'],manager:['encargado','manager','responsável'],instructor:['profesor','instructor','professor']};
 const index=language==='en'?1:language==='pt'?2:0,roleName=(roles[role]||roles.instructor)[index];
 const date=expires?new Intl.DateTimeFormat(language,{dateStyle:'long',timeZone:'UTC'}).format(new Date(expires)):'';
 const copy=language==='en'?['Invitation to gymindex',`Join ${academy}`,`${academy} has invited you to join as ${roleName}. Sign in with the email address that received this invitation. If you are new, create your own password. No subscription is needed to join the team.`,'Accept invitation',`${date?`Valid until ${date}. `:''}If you did not expect this invitation, ignore it. This link is personal.`]:language==='pt'?['Convite para o gymindex',`Junte-se a ${academy}`,`${academy} convidou-o para participar como ${roleName}. Entre com o email que recebeu este convite. Se ainda não tem conta, escolha a sua palavra-passe. Não precisa de subscrever um plano para entrar na equipa.`,'Aceitar convite',`${date?`Válido até ${date}. `:''}Se não esperava este convite, ignore-o. Este link é pessoal.`]:['Invitación a gymindex',`Únete a ${academy}`,`${academy} te invita como ${roleName}. Accede con el correo que ha recibido esta invitación. Si no tienes cuenta, elige tu propia contraseña. No necesitas contratar un plan para unirte al equipo.`,'Aceptar invitación',`${date?`Válida hasta el ${date}. `:''}Si no esperabas esta invitación, ignórala. Este enlace es personal.`];
 return{subject:copy[0],html:emailLayout({locale:language,title:copy[1],body:copy[2],button:copy[3],footer:copy[4],link,origin:new URL(link).origin}),text:`${copy[1]}\n\n${copy[2]}\n\n${copy[3]}: ${link}\n\n${copy[4]}`};
}
