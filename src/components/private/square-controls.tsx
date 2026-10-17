import {SquareConnect} from './square-connect';
import {ActionForm} from './action-form';
import {tr} from '@/content/private-app';
import {checked} from '@/modules/core/data';
import {squareConfigured} from '@/lib/payments/square-config';
import {squareAction} from '@/modules/billing/square-actions';
import type {PageProps} from './academy-pages';

export async function SquareBilling({locale,context,query}:PageProps){
 if(!squareConfigured())return null;
 const {db,org,member,locations,writable}=context;
 const [er,cr,ar,lr]=await Promise.all([
  db.from('billing_entities').select('id,name,country').eq('organization_id',org.id),
  db.from('square_connections').select('*').eq('organization_id',org.id),
  db.from('square_location_assignments').select('*').eq('organization_id',org.id),
  db.from('location_billing_entities').select('*').eq('organization_id',org.id),
 ]);
 const entities=checked(er),connections=checked(cr),assignments=checked(ar),links=checked(lr),canManage=writable&&['owner','admin'].includes(member.role);
 return <section className="app-editor" id="square"><h2>{tr(locale,'Cobros de alumnos con Square','Student payments with Square','Pagamentos de alunos com Square')}</h2>
  <p className="field-hint">{tr(locale,'Sandbox. Solo tarjetas y alumnos de prueba. La suscripción de tu academia a gymindex se gestiona por separado con Stripe.','Sandbox. Test cards and students only. Your academy’s gymindex subscription is managed separately with Stripe.','Sandbox. Apenas cartões e alunos de teste. A subscrição da academia no gymindex é gerida separadamente pelo Stripe.')}</p>
  {query.square==='error'&&<p role="alert" className="form-error">{tr(locale,'No se pudo conectar. Usa una cuenta Sandbox del mismo país que el titular y vuelve a intentarlo.','Connection failed. Use a Sandbox account in the same country as the payment recipient and try again.','Não foi possível ligar. Use uma conta Sandbox do mesmo país do titular e tente novamente.')}</p>}
  {!entities.length&&<a href="#billing-entities">{tr(locale,'Añade primero el titular de los cobros.','Add the payment recipient first.','Adicione primeiro o titular dos recebimentos.')}</a>}
  {entities.map(entity=>{
   const connection=connections.find(c=>c.billing_entity_id===entity.id),connected=connection?.status==='connected';
   const available=(connection?.locations||[]) as {id:string;name:string}[];
   return <div className="app-section" key={entity.id}><h3>{entity.name} ({entity.country})</h3><p>{connected?tr(locale,'Conectada','Connected','Ligada'):tr(locale,'Conexión pendiente','Connection required','Ligação pendente')}</p>
    {connection?.last_error&&<p role="alert" className="app-alert">{tr(locale,'No hemos podido verificar Square. Se conserva el historial. Revisa la conexión antes de realizar nuevos cobros.','We could not verify Square. Your history is preserved. Check the connection before taking new payments.','Não foi possível verificar o Square. O histórico está preservado. Verifique a ligação antes de novos pagamentos.')}</p>}
    {canManage&&['ES','IE'].includes(entity.country)&&<SquareConnect locale={locale} entity={entity.id} connected={connected}/>}
    {connected&&locations.filter(l=>links.some(link=>link.billing_entity_id===entity.id&&link.location_id===l.id)).map(location=><ActionForm key={location.id+(assignments.find(a=>a.location_id===location.id)?.square_location_id||'')} action={squareAction} locale={locale} label={tr(locale,'Guardar sede','Save location','Guardar local')} disabled={!canManage}>
     <input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="assign"/><input type="hidden" name="location_id" value={location.id}/>
     <label>{location.name}<select name="square_location" required defaultValue={assignments.find(a=>a.location_id===location.id)?.square_location_id||''}><option value="" disabled>{tr(locale,'Selecciona el local de Square','Select the Square location','Selecione o local Square')}</option>{available.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
    </ActionForm>)}
    {connection&&canManage&&<details className="app-details"><summary>{tr(locale,'Desconectar Square','Disconnect Square','Desligar Square')}</summary><p>{tr(locale,'Esto revoca el acceso de gymindex. Las suscripciones de alumnos siguen en Square y deben gestionarse allí. Se conservan los pagos y el historial.','This revokes gymindex access. Student subscriptions remain in Square and must be managed there. Payments and history are retained.','Isto revoga o acesso do gymindex. As subscrições de alunos continuam no Square e devem ser geridas lá. Os pagamentos e o histórico são mantidos.')}</p><ActionForm action={squareAction} locale={locale} label={tr(locale,'Revocar acceso','Revoke access','Revogar acesso')}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="disconnect"/><input type="hidden" name="entity_id" value={entity.id}/></ActionForm></details>}
   </div>;
  })}
 </section>;
}
