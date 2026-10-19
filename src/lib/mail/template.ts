export const escapeHtml=(value:string)=>value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]!);

export function studentInvitationTemplate(locale:string,link:string,academy:string,expires:string){
 const i=locale==='en'?1:locale==='pt'?2:0;
 const title=['Tu academia te invita a gymindex','Your academy invites you to gymindex','A sua academia convida-o para o gymindex'][i];
 const body=[`${academy} te invita a consultar tus deportes, cinturones e historial de graduaciones. Entra con el correo que ha recibido esta invitación. Si no tienes cuenta, elige tu propia contraseña.\n\nPuedes reunir varias academias en una cuenta. Tu historial solo se comparte con otra academia cuando tú lo autorizas. Este acceso de alumno no requiere contratar un plan.`,`${academy} invites you to view your sports, ranks and promotion history. Sign in with the email that received this invitation. If you do not have an account, choose your own password.\n\nYou can link several academies to one account. Your history is only shared with another academy when you authorise it. Student access does not require a subscription.`,`${academy} convida-o a consultar os seus desportos, cintos e histórico de graduações. Entre com o email que recebeu este convite. Se não tem conta, escolha a sua palavra-passe.\n\nPode reunir várias academias numa conta. O seu histórico só é partilhado com outra academia quando o autoriza. O acesso de aluno não exige subscrição.`][i];
 const button=['Ver invitación','View invitation','Ver convite'][i],date=new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(expires));
 const footer=[`Enlace personal, válido hasta el ${date}. Si no esperabas esta invitación, ignora el correo.`,`Personal link, valid until ${date}. If you were not expecting this invitation, ignore this email.`,`Ligação pessoal, válida até ${date}. Se não esperava este convite, ignore o email.`][i];
 return{subject:title,text:`${title}\n\n${body}\n\n${button}: ${link}\n\n${footer}`,html:emailLayout({locale,title,body,button,link,footer,origin:new URL(link).origin})};
}

export function billingTemplate(template:string,payload:Record<string,unknown>,origin:string){
 const locale=payload.locale==='en'?'en':payload.locale==='pt'?'pt':'es',index=locale==='en'?1:locale==='pt'?2:0;
 let title:string,body:string;
 if(template==='payer_code'){
  if(typeof payload.code!=='string'||!/^\d{6}$/.test(payload.code))throw new Error('invalid_template');
  title=['Tu código de verificación','Your verification code','O seu código de verificação'][index];
  body=[`Código: ${payload.code}\n\nVálido durante 10 minutos para gestionar tu cuota en ${payload.academy}. No compartas este código. Si no lo has solicitado, ignora este correo.`,`Code: ${payload.code}\n\nValid for 10 minutes to manage your membership at ${payload.academy}. Do not share this code. If you did not request it, ignore this email.`,`Código: ${payload.code}\n\nVálido durante 10 minutos para gerir a quota em ${payload.academy}. Não partilhe este código. Se não o pediu, ignore este email.`][index];
 }else if(template==='cancellation_receipt'){
  const received=new Date(String(payload.received_at)),effective=new Date(String(payload.effective_on)+'T12:00:00Z');if(!Number.isFinite(received.valueOf())||!Number.isFinite(effective.valueOf()))throw new Error('invalid_template');
  const time=new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:'UTC'}).format(received);
  const end=new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(effective);
  title=['Hemos recibido tu baja','Cancellation notice received','Recebemos o seu cancelamento'][index];
  body=[`Recibida el ${time} UTC.\nSin renovación desde el ${end}.\nLos períodos pagados se conservan. La academia revisará cualquier ajuste que corresponda.\nReferencia: ${payload.notice_id}`,`Received on ${time} UTC.\nNo renewal from ${end}.\nPaid periods are preserved. Your academy will review any applicable adjustment.\nReference: ${payload.notice_id}`,`Recebido em ${time} UTC.\nSem renovação a partir de ${end}.\nOs períodos pagos são preservados. A academia analisará os ajustes aplicáveis.\nReferência: ${payload.notice_id}`][index];
 }else if(template==='trial_notice'){
  const trial=new Date(String(payload.trial_ends_at)),until=new Date(String(payload.delete_after));
  if(!Number.isFinite(trial.valueOf())||!Number.isFinite(until.valueOf()))throw new Error('invalid_template');
  const format=new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:String(payload.timezone||'UTC')});
  title=payload.stage==='ending'?['Tu prueba de gymindex termina pronto','Your gymindex trial ends soon','O seu teste do gymindex termina em breve'][index]:payload.stage==='final'?['Último aviso para conservar tus datos','Final reminder to keep your data','Último aviso para conservar os seus dados'][index]:['Tu prueba ha terminado. Conserva o exporta tus datos','Your trial has ended. Keep or export your data','O seu teste terminou. Conserve ou exporte os seus dados'][index];
  const retentionDays=Math.round((until.valueOf()-trial.valueOf())/86400000);
  if(retentionDays<14)throw new Error('invalid_template');
  const trialStatus=payload.stage==='ending'
   ? [`Tu prueba termina el ${format.format(trial)}. Después podrás consultar y exportar los datos durante ${retentionDays} días.`,`Your trial ends on ${format.format(trial)}. You can then view and export your data for ${retentionDays} days.`,`O seu teste termina em ${format.format(trial)}. Depois poderá consultar e exportar os dados durante ${retentionDays} dias.`]
   : [`Tu prueba terminó el ${format.format(trial)}. Ahora estás en el período de conservación de ${retentionDays} días. Puedes consultar y exportar tus datos.`,`Your trial ended on ${format.format(trial)}. You are now in the ${retentionDays}-day retention period. You can view and export your data.`,`O seu teste terminou em ${format.format(trial)}. Está agora no período de conservação de ${retentionDays} dias. Pode consultar e exportar os seus dados.`];
  body=[`${payload.academy}\n${trialStatus[0]}\n\nActiva tu suscripción para continuar. Si no continúas, eliminaremos los datos operativos a partir del ${format.format(until)}. Descarga tu copia desde Configuración antes de esa fecha. Los registros que deban conservarse se revisan por separado.`,`${payload.academy}\n${trialStatus[1]}\n\nActivate your subscription to continue. Otherwise, we will delete operational data from ${format.format(until)}. Download your copy from Settings before that date. Records that must be retained are reviewed separately.`,`${payload.academy}\n${trialStatus[2]}\n\nAtive a subscrição para continuar. Caso contrário, eliminaremos os dados operacionais a partir de ${format.format(until)}. Descarregue a sua cópia nas Definições antes dessa data. Os registos que devam ser conservados são revistos separadamente.`][index];
 }else if(template==='saas_notice'){
  const end=new Date(String(payload.period_end));
  const date=Number.isFinite(end.valueOf())?new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:String(payload.timezone||'UTC')}).format(end):'';
  if(payload.state==='cancelled'){
   title=['Tu suscripción a gymindex ha terminado','Your gymindex subscription has ended','A sua subscrição do gymindex terminou'][index];
   body=['No se renovará. Puedes consultar tu cuenta y las facturas desde Configuración.','It will not renew. You can view your account and invoices in Settings.','Não será renovada. Pode consultar a conta e as faturas nas Definições.'][index];
  }else if(payload.state==='past_due'){
   title=['Revisa el pago de gymindex','Review your gymindex payment','Verifique o pagamento do gymindex'][index];
   body=['No hemos podido confirmar tu renovación. Abre Configuración para revisar la factura o actualizar la tarjeta. No vuelvas a contratar otra suscripción.','We could not confirm your renewal. Open Settings to review the invoice or update your card. Do not create another subscription.','Não foi possível confirmar a renovação. Abra as Definições para consultar a fatura ou atualizar o cartão. Não crie outra subscrição.'][index];
   if(payload.grace_ends_at){
    const until=new Date(String(payload.grace_ends_at));
    if(!Number.isFinite(until.valueOf()))throw new Error('invalid_template');
    const deadline=new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:String(payload.timezone||'UTC')}).format(until);
    if(payload.grace_stage==='expired'){
     title=['Tu equipo está en modo consulta','Your team has view-only access','A sua equipa está em modo de consulta'][index];
     body+='\n\n'+[`El plazo de cortesía de tres días terminó el ${deadline}. Puedes consultar y exportar tus datos, gestionar tu suscripción y tramitar bajas de alumnos. Al confirmarse el pago se recupera el acceso habitual.`,`The three-day grace period ended on ${deadline}. You can view and export your data, manage your subscription and record student cancellations. Normal access resumes when payment is confirmed.`,`O prazo de tolerância de três dias terminou em ${deadline}. Pode consultar e exportar os dados, gerir a subscrição e registar cancelamentos de alunos. O acesso habitual é recuperado quando o pagamento for confirmado.`][index];
    }else{
     if(payload.grace_stage==='ending')title=['Tu plazo de cortesía termina pronto','Your grace period ends soon','O prazo de tolerância termina em breve'][index];
     body+='\n\n'+[`Dispones de tres días de cortesía desde que detectamos el impago. Puedes seguir trabajando hasta el ${deadline}. Después conservarás el acceso para consultar, exportar y resolver el pago. Los reintentos no amplían este plazo.`,`You have a three-day grace period from when we detect the failed payment. You can keep working until ${deadline}. After that, you retain access to view, export and resolve payment. Retries do not extend this deadline.`,`Dispõe de três dias de tolerância desde a deteção do pagamento em falta. Pode continuar a trabalhar até ${deadline}. Depois mantém o acesso para consultar, exportar e resolver o pagamento. As novas tentativas não prolongam o prazo.`][index];
    }
   }
  }else if(payload.cancel===true){
   title=['Tu baja de gymindex está programada','Your gymindex cancellation is scheduled','O cancelamento do gymindex está agendado'][index];
   body=[`Conservas el acceso hasta el ${date}. No habrá una nueva renovación. Puedes consultar o cambiar tu decisión en Configuración.`,`Your access continues until ${date}. There will be no further renewal. You can review or change your decision in Settings.`,`Mantém o acesso até ${date}. Não haverá nova renovação. Pode consultar ou alterar a decisão nas Definições.`][index];
  }else if(payload.state==='trialing'){
   title=['Tu suscripción está preparada','Your subscription is ready','A sua subscrição está preparada'][index];
   body=[`Conservas los días gratuitos. El primer cobro está previsto para el ${date}. Puedes gestionar la tarjeta, consultar las condiciones o cancelar desde Configuración.`,`Your remaining free days are preserved. The first charge is scheduled for ${date}. Manage your card, review the terms or cancel in Settings.`,`Os dias gratuitos restantes mantêm-se. A primeira cobrança está prevista para ${date}. Pode gerir o cartão, consultar as condições ou cancelar nas Definições.`][index];
  }else if(payload.state==='active'){
   title=['Tu suscripción a gymindex está activa','Your gymindex subscription is active','A sua subscrição do gymindex está ativa'][index];
   body=[`Ya puedes continuar con ${payload.academy}. Consulta tu próxima renovación, tarjeta y facturas en Configuración.`,`You can continue with ${payload.academy}. Review your next renewal, card and invoices in Settings.`,`Pode continuar com ${payload.academy}. Consulte a próxima renovação, o cartão e as faturas nas Definições.`][index];
  }else throw new Error('invalid_template');
 }else if(template==='billing_digest'){
  title=['Cobros que requieren atención','Billing needs attention','Cobranças que requerem atenção'][index];
  body=['Hay incidencias pendientes en tu equipo. Consulta el panel para revisar cuotas vencidas, bajas y asistencias sin cobertura.','Your team has outstanding issues. Open the dashboard to review overdue fees, cancellations and attendance without coverage.','Existem ocorrências pendentes na sua equipa. Consulte o painel para rever quotas vencidas, cancelamentos e presenças sem cobertura.'][index];
 }else throw new Error('invalid_template');
 if(template==='payer_code')body+='\n\n'+['Vuelve a la página donde has solicitado el código e introdúcelo allí.','Return to the page where you requested the code and enter it there.','Volte à página onde pediu o código e introduza-o aí.'][index];
 const button=['Abrir gymindex','Open gymindex','Abrir gymindex'][index],link=['trial_notice','saas_notice'].includes(template)&&typeof payload.slug==='string'&&/^[a-f0-9]{16}$/.test(payload.slug)?`${new URL(origin).origin}/${locale}/app/o/${payload.slug}/settings${template==='trial_notice'?'#data-export':''}`:template==='billing_digest'?`${new URL(origin).origin}/${locale}/app`:'';
 return{subject:title,text:`${title}\n\n${body}${link?`\n\n${button}: ${link}`:''}`,html:emailLayout({locale,title,body,button,link,footer:'',origin:new URL(origin).origin})};
}

// Inline styles and presentation tables work in email clients without JavaScript or web fonts.
export function emailLayout({locale,title,body,button,link,footer,origin}:{locale:string;title:string;body:string;button:string;link:string;footer:string;origin:string}) {
 return `<!doctype html><html lang="${escapeHtml(locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(title)}</title></head><body style="margin:0;padding:0;background:#f4f5f7;color:#17202b;font-family:Arial,Helvetica,sans-serif"><div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escapeHtml(title)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;table-layout:fixed;background:#fff;border:1px solid #e3e7ed;border-radius:16px"><tr><td style="padding:32px 32px 24px;overflow-wrap:anywhere;word-break:break-word"><img src="${escapeHtml(origin)}/images/email-logo.png" width="168" height="38" alt="gymindex" style="display:block;border:0;width:168px;height:38px"><h1 style="font-size:27px;line-height:1.2;letter-spacing:-0.6px;margin:32px 0 18px">${escapeHtml(title)}</h1><p style="font-size:16px;line-height:1.6;margin:0 0 26px">${escapeHtml(body).replace(/\r?\n/g,'<br>')}</p>${link?`<table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#2946cf" style="border-radius:8px"><a href="${escapeHtml(link)}" style="display:inline-block;padding:16px 24px;color:#fff;text-decoration:none;font-size:16px;font-weight:bold">${escapeHtml(button)}</a></td></tr></table>`:""}${footer?`<p style="color:#647082;font-size:13px;line-height:1.6;margin:26px 0 0">${escapeHtml(footer)}</p>`:''}</td></tr><tr><td style="padding:20px 32px;border-top:1px solid #edf0f4;color:#647082;font-size:12px">gymindex.app</td></tr></table></td></tr></table></body></html>`;
}

export function invitationTemplate(locale:string,link:string,academy='gymindex',role='instructor',expires?:string){
 const language=locale==='en'?'en':locale==='pt'?'pt':'es';
 const roles:Record<string,string[]>={owner:['propietario','owner','proprietário'],admin:['administrador','administrator','administrador'],manager:['encargado','manager','responsável'],instructor:['profesor','instructor','professor']};
 const index=language==='en'?1:language==='pt'?2:0,roleName=(roles[role]||roles.instructor)[index];
 const date=expires?new Intl.DateTimeFormat(language,{dateStyle:'long',timeZone:'UTC'}).format(new Date(expires)):'';
 const copy=language==='en'?['Invitation to gymindex',`Join ${academy}`,`${academy} has invited you to join as ${roleName}. Sign in with the email address that received this invitation. If you are new, create your own password. No subscription is needed to join the team.`,'Accept invitation',`${date?`Valid until ${date}. `:''}If you did not expect this invitation, ignore it. This link is personal.`]:language==='pt'?['Convite para o gymindex',`Junte-se a ${academy}`,`${academy} convidou-o para participar como ${roleName}. Entre com o email que recebeu este convite. Se ainda não tem conta, escolha a sua palavra-passe. Não precisa de subscrever um plano para entrar na equipa.`,'Aceitar convite',`${date?`Válido até ${date}. `:''}Se não esperava este convite, ignore-o. Este link é pessoal.`]:['Invitación a gymindex',`Únete a ${academy}`,`${academy} te invita como ${roleName}. Accede con el correo que ha recibido esta invitación. Si no tienes cuenta, elige tu propia contraseña. No necesitas contratar un plan para unirte al equipo.`,'Aceptar invitación',`${date?`Válida hasta el ${date}. `:''}Si no esperabas esta invitación, ignórala. Este enlace es personal.`];
 return{subject:copy[0],html:emailLayout({locale:language,title:copy[1],body:copy[2],button:copy[3],footer:copy[4],link,origin:new URL(link).origin}),text:`${copy[1]}\n\n${copy[2]}\n\n${copy[3]}: ${link}\n\n${copy[4]}`};
}
