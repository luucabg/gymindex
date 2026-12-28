import { renderMail, type EmailContent } from "./layout.ts";

export { emailLayout, escapeHtml } from "./layout.ts";

function language(value: unknown) {
  const locale = value === "en" || value === "pt" ? value : "es";
  const t = (es: string, en: string, pt: string) => locale === "en" ? en : locale === "pt" ? pt : es;
  return { locale, t };
}

function dateOf(value: unknown) {
  const date = new Date(String(value));
  if (!Number.isFinite(date.valueOf())) throw new Error("invalid_template");
  return date;
}

function invitation(localeValue: string, link: string, expires?: string) {
  const { locale, t } = language(localeValue);
  const details: NonNullable<EmailContent["details"]> = [];
  if (expires) {
    const until = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short", timeZone: "UTC" });
    details.push([t("Caduca el", "Valid until", "Válido até"), until.format(dateOf(expires)) + " UTC"]);
  }
  return {
    locale, t, link, origin: new URL(link).origin, details,
    footer: t(
      "Este enlace es personal. Si no esperabas la invitación, puedes ignorar este correo.",
      "This link is just for you. If you weren’t expecting an invitation, you can ignore this email.",
      "Este link é pessoal. Se não esperava o convite, pode ignorar este email.",
    ),
  };
}

export function invitationTemplate(localeValue: string, link: string, academy = "gymindex", role = "instructor", expires?: string) {
  const { t, ...base } = invitation(localeValue, link, expires);
  const roles: Record<string, string> = {
    owner: t("Propietario", "Owner", "Proprietário"),
    admin: t("Administrador", "Administrator", "Administrador"),
    manager: t("Encargado", "Manager", "Responsável"),
    instructor: t("Profesor", "Instructor", "Professor"),
  };
  const profile = Object.hasOwn(roles, role) ? roles[role] : roles.instructor;
  return renderMail({
    ...base, illustration: "team",
    title: t(`Únete a ${academy}`, `Join ${academy}`, `Junte-se a ${academy}`),
    preview: t("Tu invitación para formar parte del equipo.", "Your invitation to join the team.", "O seu convite para fazer parte da equipa."),
    body: t(
      "Te han invitado a formar parte del equipo en gymindex. Entra con el correo al que llegó la invitación.",
      "The team has invited you to their academy on gymindex. Sign in with the address that received this email.",
      "A equipa convidou-o para a academia no gymindex. Entre com o endereço que recebeu este email.",
    ),
    details: [[t("Tu rol", "Your role", "O seu perfil"), profile], ...base.details],
    caption: t(
      "Si es tu primera vez, elige una contraseña. No necesitas contratar un plan.",
      "If you’re new, choose a password. You don’t need a subscription to join the team.",
      "Se é a primeira vez, escolha uma palavra-passe. Não precisa de subscrever um plano para entrar na equipa.",
    ),
    button: t("Aceptar invitación", "Accept invitation", "Aceitar convite"),
  }, t("Invitación a gymindex", "Invitation to gymindex", "Convite para o gymindex"));
}

export function studentInvitationTemplate(localeValue: string, link: string, academy: string, expires: string) {
  const { t, ...base } = invitation(localeValue, link, expires);
  return renderMail({
    ...base, illustration: "team",
    title: t("Tu progreso en la academia", "Your progress at the academy", "O seu progresso na academia"),
    preview: t("Consulta tus deportes, cinturones y graduaciones.", "See your sports, ranks and promotions.", "Consulte os seus desportos, cintos e graduações."),
    body: t(
      `${academy} te invita a consultar tus deportes, cinturones y graduaciones en gymindex. Entra con este correo. Si aún no tienes cuenta, elige una contraseña.`,
      `${academy} invites you to see your sports, ranks and promotion history on gymindex. Sign in with this email address. If you’re new, choose a password.`,
      `${academy} convida-o a consultar os seus desportos, cintos e graduações no gymindex. Entre com este email. Se ainda não tem conta, escolha uma palavra-passe.`,
    ),
    caption: t(
      "El acceso de alumno es gratuito. Puedes reunir varias academias en una cuenta. Tú decides si compartes tu historial con otra academia.",
      "Student access is free. You can link several academies to one account. You decide whether to share your history with another academy.",
      "O acesso de aluno é gratuito. Pode reunir várias academias numa conta. Só partilhamos o seu histórico com outra academia se autorizar.",
    ),
    button: t("Ver invitación", "View invitation", "Ver convite"),
  }, t("Tu academia te invita a gymindex", "Your academy invites you to gymindex", "A sua academia convida-o para o gymindex"));
}

export function biometricInvitationTemplate(localeValue: string, link: string, academy: string, expires: string) {
  const { t, ...base } = invitation(localeValue, link, expires);
  return renderMail({
    ...base, illustration: "document",
    title: t("Tú eliges cómo registrar tu asistencia", "Choose how to check in", "Escolha como registar a sua presença"),
    preview: t("Puedes leer y descargar el documento sin crear una cuenta.", "Read and download the document without an account.", "Pode ler e descarregar o documento sem criar conta."),
    body: t(
      `${academy} te pide permiso para usar el reconocimiento facial al registrar la asistencia. Puedes rechazarlo y seguir usando el registro manual sin penalización.\n\nPuedes leer, descargar y firmar el documento desde el móvil sin crear una cuenta.`,
      `${academy} asks for permission to use facial recognition for attendance. You can decline and use manual attendance without penalty.\n\nRead, download and sign the document on your phone without creating an account.`,
      `${academy} pede autorização para usar o reconhecimento facial no registo de presenças. Pode recusar e continuar a usar o registo manual sem penalização.\n\nPode ler, descarregar e assinar o documento no telemóvel sem criar conta.`,
    ),
    caption: t(
      "Solo el representante legal puede firmar por un menor. La academia comprobará la identidad y la representación antes de activar el permiso. Recibir este correo no lo activa.",
      "Only a legal guardian can sign for a child. The academy will verify identity and authority before enabling consent. Receiving this email does not enable it.",
      "Só o representante legal pode assinar por um menor. A academia verificará a identidade e a representação antes de ativar o consentimento. Receber este email não o ativa.",
    ),
    button: t("Leer documento", "Read document", "Ler documento"),
    footer: t(
      "No reenvíes este enlace personal. Si no esperabas el correo, ignóralo o contacta con la academia.",
      "Do not forward this personal link. If this email was unexpected, ignore it or contact the academy.",
      "Não reencaminhe este link pessoal. Se não esperava o email, ignore-o ou contacte a academia.",
    ),
  }, t("Tu academia solicita un permiso opcional", "Your academy requests optional consent", "A sua academia solicita um consentimento opcional"));
}

type Payload = Record<string, unknown>;

export function billingTemplate(template: string, payload: Payload, origin: string) {
  const { locale, t } = language(payload.locale);
  const base = { locale, origin: new URL(origin).origin };
  const academy = typeof payload.academy === "string" ? payload.academy.trim() : "";

  if (template === "payer_code") {
    if (typeof payload.code !== "string" || !/^\d{6}$/.test(payload.code)) throw new Error("invalid_template");
    return renderMail({
      ...base, illustration: "access",
      title: t("Tu código de verificación", "Your verification code", "O seu código de verificação"),
      preview: t("Tienes 10 minutos para verificar el acceso a tu cuota.", "Verify access to your membership within 10 minutes.", "Tem 10 minutos para verificar o acesso à sua quota."),
      body: t(
        `Para gestionar tu cuota en ${academy}, introduce este código en la página donde lo solicitaste.`,
        `To manage your membership at ${academy}, enter this code on the page where you requested it.`,
        `Para gerir a sua quota em ${academy}, introduza este código na página onde o pediu.`,
      ),
      code: payload.code,
      caption: t("El código caduca en 10 minutos.", "This code expires in 10 minutes.", "O código expira em 10 minutos."),
      footer: t("No compartas este código. Si no lo has pedido, ignora el correo.", "Do not share this code. If you didn’t request it, ignore this email.", "Não partilhe este código. Se não o pediu, ignore este email."),
    });
  }

  if (template === "cancellation_receipt") {
    const received = dateOf(payload.received_at);
    const effective = dateOf(`${payload.effective_on}T12:00:00Z`);
    if (typeof payload.notice_id !== "string" || !payload.notice_id.trim()) throw new Error("invalid_template");
    const time = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short", timeZone: "UTC" });
    const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
    return renderMail({
      ...base, illustration: "document",
      title: t("Hemos recibido tu baja", "Cancellation notice received", "Recebemos o seu cancelamento"),
      preview: t("Guarda el justificante con la fecha y la referencia de tu solicitud.", "Keep this receipt with your cancellation date and reference.", "Guarde este comprovativo com a data e a referência do pedido."),
      body: t(
        "Tu solicitud ha quedado registrada. Conservas los periodos ya pagados y la academia revisará los ajustes que correspondan.",
        "We’ve recorded your request. You keep the periods you’ve paid for. Your academy will review any adjustments due.",
        "Registámos o seu pedido. Mantém os períodos já pagos e a academia vai analisar os ajustes aplicáveis.",
      ),
      details: [
        [t("Baja recibida", "Received", "Pedido recebido"), time.format(received) + " UTC"],
        [t("Sin renovación desde", "No renewal from", "Sem renovação a partir de"), date.format(effective)],
        [t("Referencia", "Reference", "Referência"), payload.notice_id],
      ],
      footer: t("Guarda este correo como justificante de tu solicitud.", "Keep this email as a receipt for your request.", "Guarde este email como comprovativo do pedido."),
    });
  }

  if (template === "billing_digest") {
    return renderMail({
      ...base, illustration: "document",
      title: t("Cobros que requieren atención", "Billing needs attention", "Cobranças que requerem atenção"),
      preview: t("Tu equipo tiene incidencias de cobro pendientes.", "Your team has open billing issues.", "A sua equipa tem questões de cobrança pendentes."),
      body: t(
        "Tu equipo tiene incidencias pendientes. En el panel puedes revisar las cuotas vencidas, las bajas y las asistencias sin cobertura.",
        "Your team has outstanding issues. Open the dashboard to review overdue fees, cancellations and attendance without coverage.",
        "A sua equipa tem ocorrências pendentes. Consulte o painel para rever as quotas vencidas, os cancelamentos e as presenças sem cobertura.",
      ),
      button: t("Abrir el panel", "Open dashboard", "Abrir o painel"),
      link: `${base.origin}/${locale}/app`,
    });
  }

  const settings = typeof payload.slug === "string" && /^[a-f0-9]{16}$/.test(payload.slug)
    ? `${base.origin}/${locale}/app/o/${payload.slug}/settings` : undefined;
  const timeZone = String(payload.timezone || "UTC");
  const time = (date: Date) => new Intl.DateTimeFormat(locale, {
    day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone, timeZoneName: "shortOffset",
  }).format(date);
  const details: NonNullable<EmailContent["details"]> = academy ? [[t("Academia", "Academy", "Academia"), academy]] : [];

  if (template === "trial_notice") {
    const trial = dateOf(payload.trial_ends_at);
    const until = dateOf(payload.delete_after);
    const days = Math.round((until.valueOf() - trial.valueOf()) / 86400000);
    if (days < 14) throw new Error("invalid_template");
    const ending = payload.stage === "ending";
    const title = ending
      ? t("Tu prueba de gymindex termina pronto", "Your gymindex trial ends soon", "O seu teste do gymindex termina em breve")
      : payload.stage === "final"
        ? t("Último aviso para conservar tus datos", "Final reminder to keep your data", "Último aviso para conservar os seus dados")
        : t("Tu prueba de gymindex ha terminado", "Your gymindex trial has ended", "O seu teste do gymindex terminou");
    const end = time(trial);
    return renderMail({
      ...base, title, illustration: "calendar",
      preview: t("Activa la suscripción o descarga una copia de tus datos desde Configuración.", "Subscribe or download your data from Settings.", "Ative a subscrição ou descarregue os dados nas Definições."),
      body: ending ? t(
        `Tu prueba termina el ${end}.\nDespués podrás consultar y exportar tus datos durante ${days} días.`,
        `Your trial ends on ${end}.\nYou can then view and export your data for ${days} days.`,
        `O seu teste termina em ${end}.\nDepois poderá consultar e exportar os dados durante ${days} dias.`,
      ) : t(
        `Tu prueba terminó el ${end}.\nPuedes consultar y exportar tus datos durante los ${days} días posteriores al fin de la prueba.`,
        `Your trial ended on ${end}.\nYou can view and export your data for ${days} days after your trial ended.`,
        `O seu teste terminou em ${end}.\nPode consultar e exportar os dados nos ${days} dias após o fim do teste.`,
      ),
      details: [...details, [t("Borrado a partir del", "Deletion from", "Eliminação a partir de"), time(until)]],
      caption: t(
        "Activa la suscripción para continuar. Si decides no seguir, descarga una copia desde Configuración antes de la fecha indicada.",
        "Activate your subscription to continue. If you decide to leave, download a copy from Settings before the date above.",
        "Ative a subscrição para continuar. Se decidir não continuar, descarregue uma cópia nas Definições antes da data indicada.",
      ),
      footer: t(
        "Si no continúas, eliminaremos los datos operativos a partir de esa fecha. Revisamos por separado los registros que deban conservarse.",
        "If you don’t continue, we’ll delete operational data from that date. Records that must be retained are reviewed separately.",
        "Se não continuar, eliminaremos os dados operacionais a partir dessa data. Os registos que devam ser conservados são revistos separadamente.",
      ),
      button: t("Ir a la exportación", "Go to data export", "Ir para a exportação"),
      link: settings && `${settings}#data-export`,
    });
  }

  if (template !== "saas_notice") throw new Error("invalid_template");
  const subscription = {
    ...base, details, link: settings && `${settings}#subscription`,
    button: t("Ver suscripción", "View subscription", "Ver subscrição"),
    preview: t("Consulta los detalles de tu suscripción en Configuración.", "Review your subscription in Settings.", "Consulte os dados da sua subscrição nas Definições."),
  };
  if (payload.state === "cancelled") {
    return renderMail({
      ...subscription, illustration: "document",
      title: t("Tu suscripción a gymindex ha terminado", "Your gymindex subscription has ended", "A sua subscrição do gymindex terminou"),
      body: t(
        "Ya no se renovará. Puedes consultar tu cuenta y las facturas en Configuración.",
        "It will not renew. You can view your account and invoices in Settings.",
        "Não será renovada. Pode consultar a conta e as faturas nas Definições.",
      ),
    });
  }
  if (payload.state === "past_due") {
    const expired = payload.grace_stage === "expired" && !!payload.grace_ends_at;
    let title = t("Revisa el pago de gymindex", "Review your gymindex payment", "Verifique o pagamento do gymindex");
    let caption;
    if (payload.grace_ends_at) {
      const deadline = time(dateOf(payload.grace_ends_at));
      details.push([t("Fin de la cortesía", "Grace period end", "Fim da tolerância"), deadline]);
      if (expired) {
        title = t("Tu equipo está en modo consulta", "Your team has view-only access", "A sua equipa está em modo de consulta");
        caption = t(
          "El plazo de cortesía de tres días ha terminado. Puedes consultar y exportar datos, gestionar la suscripción y tramitar bajas de alumnos. Recuperarás el acceso habitual cuando se confirme el pago.",
          "The three-day grace period has ended. You can view and export data, manage your subscription and record student cancellations. Normal access resumes when payment is confirmed.",
          "O prazo de tolerância de três dias terminou. Pode consultar e exportar dados, gerir a subscrição e registar cancelamentos de alunos. O acesso habitual é recuperado quando o pagamento for confirmado.",
        );
      } else {
        if (payload.grace_stage === "ending") {
          title = t("Tu plazo de cortesía termina pronto", "Your grace period ends soon", "O prazo de tolerância termina em breve");
        }
        caption = t(
          "Puedes seguir trabajando durante los tres días de cortesía desde que detectamos el impago. Después podrás consultar y exportar datos y resolver el pago. Los reintentos no amplían el plazo.",
          "You can keep working for three days from when we detect the failed payment. After that, you can still view and export data and resolve payment. Retries do not extend the deadline.",
          "Pode continuar a trabalhar nos três dias após a deteção do pagamento em falta. Depois poderá consultar e exportar dados e resolver o pagamento. As novas tentativas não prolongam o prazo.",
        );
      }
    }
    return renderMail({
      ...subscription, title, caption, illustration: "calendar",
      preview: t("Puedes revisar la factura y la tarjeta desde Configuración.", "Review your invoice and card in Settings.", "Consulte a fatura e o cartão nas Definições."),
      body: t(
        "No hemos podido confirmar la renovación. Revisa la factura o actualiza la tarjeta en Configuración.",
        "We couldn’t confirm your renewal. Review the invoice or update your card in Settings.",
        "Não foi possível confirmar a renovação. Consulte a fatura ou atualize o cartão nas Definições.",
      ),
      button: t("Revisar el pago", "Review payment", "Verificar o pagamento"),
      footer: t("No vuelvas a contratar otra suscripción para resolver el pago.", "Do not create a second subscription to resolve the payment.", "Não crie uma nova subscrição para resolver o pagamento."),
    });
  }

  // A missing billing period must never be shown as an invented billing date.
  const period = payload.period_end ? dateOf(payload.period_end) : null;
  if (payload.cancel === true) {
    if (period) details.push([t("Acceso hasta", "Access until", "Acesso até"), time(period)]);
    return renderMail({
      ...subscription, illustration: "calendar",
      title: t("Tu baja de gymindex está programada", "Your gymindex cancellation is scheduled", "O cancelamento do gymindex está agendado"),
      body: t(
        "Conservas el acceso hasta el final del periodo actual. No habrá otra renovación. Puedes consultar o cambiar tu decisión en Configuración.",
        "You keep access until the end of the current period. There will be no further renewal. Review or change your decision in Settings.",
        "Mantém o acesso até ao fim do período atual. Não haverá outra renovação. Pode consultar ou alterar a decisão nas Definições.",
      ),
    });
  }
  if (payload.state === "trialing") {
    if (period) details.push([t("Primer cobro previsto", "First scheduled charge", "Primeira cobrança prevista"), time(period)]);
    return renderMail({
      ...subscription, illustration: "calendar",
      title: t("Tu suscripción está preparada", "Your subscription is ready", "A sua subscrição está preparada"),
      body: t(
        "Conservas los días gratuitos de la prueba. Puedes gestionar la tarjeta, consultar las condiciones o cancelar en Configuración.",
        "You keep your remaining free days. Manage your card, review the terms or cancel in Settings.",
        "Mantém os dias gratuitos restantes. Pode gerir o cartão, consultar as condições ou cancelar nas Definições.",
      ),
    });
  }
  if (payload.state === "active") {
    return renderMail({
      ...subscription, illustration: "letter",
      title: t("Tu suscripción a gymindex está activa", "Your gymindex subscription is active", "A sua subscrição do gymindex está ativa"),
      body: t(
        "Ya puedes seguir trabajando con tu academia. En Configuración encontrarás la próxima renovación, tu tarjeta y las facturas.",
        "You can keep working with your academy. Review your next renewal, card and invoices in Settings.",
        "Já pode continuar a trabalhar com a sua academia. Consulte a próxima renovação, o cartão e as faturas nas Definições.",
      ),
    });
  }
  throw new Error("invalid_template");
}
