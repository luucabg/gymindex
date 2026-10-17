import {ActionForm} from './action-form';
import {changeEmail} from '@/modules/auth/actions';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

export function AccountEmail({locale}:{locale:Locale}){
 return <details className="app-details"><summary>{tr(locale,'Cambiar correo de acceso','Change sign-in email','Alterar email de acesso')}</summary>
  <p>{tr(locale,'Necesitas acceso a las dos direcciones. Este cambio conserva tu equipo, tus permisos y tus datos; no cambia el correo de facturación de Stripe.','You need access to both addresses. Your team, permissions and data stay the same; this does not change your Stripe billing email.','Precisa de acesso às duas direções. A equipa, as permissões e os dados mantêm-se; o email de faturação do Stripe não é alterado.')}</p>
  <ActionForm action={changeEmail} locale={locale} label={tr(locale,'Enviar enlaces de confirmación','Send confirmation links','Enviar ligações de confirmação')}>
   <input type="hidden" name="locale" value={locale}/><label>{tr(locale,'Nuevo correo de acceso','New sign-in email','Novo email de acesso')}<input type="email" name="email" autoComplete="email" maxLength={254} required/></label>
  </ActionForm>
 </details>;
}
