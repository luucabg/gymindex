import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import type {OrganizationContext} from '@/modules/core/data';

export function TrialNotice({context,locale}:{context:OrganizationContext;locale:Locale}){
 const {retention,org,saas}=context;
 if(!retention||saas.status!=='trialing'||retention.state==='converted')return null;
 const days=Math.round((Date.parse(retention.delete_after)-Date.parse(retention.trial_ends_at))/86400000);
 const date=new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:org.timezone}).format(new Date(retention.delete_after));
 return <p className="app-notice">{retention.state==='held'?tr(locale,'La eliminación está suspendida mientras revisamos los avisos o los registros que deben conservarse. Puedes seguir consultando y exportando tus datos.','Deletion is on hold while we review notices or records that need to be retained. You can still view and export your data.','A eliminação está suspensa enquanto revemos os avisos ou os registos que devem ser conservados. Pode continuar a consultar e exportar os dados.'):retention.state==='purging'?tr(locale,'El plazo de conservación ha terminado. La cuenta está en proceso de eliminación.','The retention period has ended. This account is being deleted.','O prazo de conservação terminou. A conta está em processo de eliminação.'):tr(locale,`Después de la prueba tienes ${days} días para consultar y descargar tus datos. Activa tu suscripción antes del ${date} para conservarlos. Si no continúas, los datos operativos se eliminarán a partir de esa fecha.`,`After the trial you have ${days} days to view and download your data. Activate your subscription before ${date} to keep it. Otherwise, operational data will be deleted from that date.`,`Após o teste tem ${days} dias para consultar e descarregar os dados. Ative a subscrição antes de ${date} para os conservar. Caso contrário, os dados operacionais serão eliminados a partir dessa data.`)}</p>;
}
