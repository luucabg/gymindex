import Link from './academy-link';
import {CreditCard,Landmark,CheckCircle2,Settings2} from 'lucide-react';
import {ActionForm} from './action-form';
import {SquareConnect} from './square-connect';
import {ContextFields} from './fields';
import {tr} from '@/content/private-app';
import {checked} from '@/modules/core/data';
import {billingAction} from '@/modules/billing/actions';
import {stripeAction} from '@/modules/billing/stripe-actions';
import {squareAction} from '@/modules/billing/square-actions';
import {connectEnvironment,connectReady} from '@/lib/payments/connect-policy';
import {squareConfigured,squareConfig} from '@/lib/payments/square-config';
import type {PageProps} from './academy-pages';
import {tuitionSetup,type TuitionProvider} from '@/lib/payments/tuition-options';
import {academyCountries,isAcademyCountry} from '@/lib/geography';

export async function TuitionSettings({locale,context,query}:PageProps) {
 const {db,org,member,locations,writable}=context;
 const recipientCountries=isAcademyCountry(org.country)?academyCountries:[org.country,...academyCountries];
 if(!['owner','admin'].includes(member.role))return <section id="collection-settings" className="app-section"><h2>{tr(locale,'Opciones de cobro','Collection options','Opções de cobrança')}</h2><p>{tr(locale,'El propietario o administrador configura las cuentas de cobro. En la ficha del alumno puedes elegir entre las opciones disponibles para tu sede.','The owner or administrator sets up payment accounts. Choose from your location’s available methods in the student record.','O proprietário ou administrador configura as contas de cobrança. Na ficha do aluno pode escolher as opções disponíveis para o seu local.')}</p></section>;
 const [er,sr,qr,ar,lr]=await Promise.all([
  db.from('billing_entities').select('id,name,country,preferred_tuition_provider').eq('organization_id',org.id).order('name'),
  db.from('payment_connections').select('billing_entity_id,charges_enabled,details_submitted,environment').eq('organization_id',org.id),
  db.from('square_connections').select('billing_entity_id,status,locations,last_error').eq('organization_id',org.id),
  db.from('square_location_assignments').select('location_id,billing_entity_id,square_location_id').eq('organization_id',org.id),
  db.from('location_billing_entities').select('location_id,billing_entity_id').eq('organization_id',org.id),
 ]);
 const entities=checked(er),stripeConnections=checked(sr),squareConnections=checked(qr),assignments=checked(ar),links=checked(lr);
 const entity=entities.find(e=>e.id===query.billing_entity)||entities[0];
 const base=`/${locale}/app/o/${org.slug}`;
 const changeManual=Boolean(entity?.preferred_tuition_provider&&entity.preferred_tuition_provider!=='manual');
 const preference=(provider:TuitionProvider)=>entity&&<ActionForm action={billingAction} locale={locale}
  label={entity.preferred_tuition_provider===provider?tr(locale,'Opción guardada','Saved preference','Opção guardada'):tr(locale,'Usar para nuevas cuotas','Use for new memberships','Usar para novas quotas')}
  disabled={!writable||entity.preferred_tuition_provider===provider}>
  <input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="tuition-preference"/>
  <input type="hidden" name="entity_id" value={entity.id}/><input type="hidden" name="provider" value={provider}/>
 </ActionForm>;
 const stripe=stripeConnections.find(c=>c.billing_entity_id===entity?.id),square=squareConnections.find(c=>c.billing_entity_id===entity?.id);
 const squareEnvironment=squareConfigured()?squareConfig().environment:null;
 const {stripe:stripeEnabled,square:squareEnabled,sandbox}=tuitionSetup(connectEnvironment(),squareEnvironment,entity?.country??org.country);
 const online=stripeEnabled||squareEnabled;
 const squareConnected=square?.status==='connected'&&!square.last_error;
 const entityLocations=locations.filter(l=>links.some(link=>link.location_id===l.id&&link.billing_entity_id===entity?.id));
 const mapped=entityLocations.filter(l=>assignments.some(a=>a.location_id===l.id&&a.billing_entity_id===entity?.id));
 const squareReady=squareEnabled&&squareConnected&&mapped.length>0;
 const stripeReady=stripeEnabled&&connectReady()&&stripe?.environment===connectEnvironment()&&stripe?.charges_enabled&&stripe.details_submitted;
 const available=(square?.locations||[]) as {id:string;name:string}[];
 const country=entity?new Intl.DisplayNames([locale],{type:'region'}).of(entity.country):'';
 const unassigned=locations.filter(l=>!links.some(link=>link.location_id===l.id));
 return <section className="tuition-settings app-section" id="collection-settings" aria-labelledby="collection-title">
  <div className="section-toolbar"><h2 id="collection-title">{tr(locale,'Cómo cobras a tus alumnos','How you collect student fees','Como cobra aos seus alunos')}</h2><Settings2 size={20} aria-hidden/></div>
  <p className="tuition-intro">{online?tr(locale,'Elige cómo cobrar las nuevas cuotas de este titular.','Choose how to collect new fees for this recipient.','Escolha como cobrar as novas quotas deste titular.'):tr(locale,'Registra los pagos en efectivo o por transferencia cuando recibas el dinero. Las cuotas pendientes seguirán visibles en Cuotas y cobros.','Record cash or bank transfers when you receive the money. Outstanding amounts stay visible in Fees and payments.','Registe os pagamentos em dinheiro ou por transferência quando os receber. As quotas em aberto continuam visíveis em Quotas e pagamentos.')}</p>
  {sandbox&&<p className="tuition-test-note">{tr(locale,'Conexiones en modo de prueba. No se realizan cargos reales.','Connections are in test mode. No real charges are made.','Ligações em modo de teste. Não são efetuadas cobranças reais.')}</p>}
  {squareEnabled&&query.square==='error'&&<p className="form-message error" role="alert">{tr(locale,'Square no se ha conectado. Comprueba que la cuenta de prueba pertenece al país del titular y vuelve a intentarlo.','Square was not connected. Check that the test account matches the recipient’s country and try again.','O Square não foi ligado. Verifique se a conta de teste pertence ao país do titular e tente novamente.')}</p>}
  {squareEnabled&&query.square==='connected'&&<p className="form-message success" role="status">{tr(locale,'Square conectado. Revisa las sedes y guarda tu preferencia.','Square connected. Check the locations and save your preference.','Square ligado. Verifique os locais e guarde a sua preferência.')}</p>}
  {!entity?<div className="tuition-empty"><Landmark size={28} aria-hidden/><h3>{tr(locale,'¿Quién recibe el dinero?','Who receives the money?','Quem recebe o dinheiro?')}</h3><p>{tr(locale,'Indica qué persona o empresa recibe las cuotas de cada sede.','Choose the person or company that receives fees for each location.','Indique a pessoa ou empresa que recebe as quotas de cada local.')}</p><a className="button button-blue" href="#billing-entities">{tr(locale,'Añadir titular de cobros','Add payment recipient','Adicionar titular dos recebimentos')}</a></div>:<>
   {entities.length>1&&<form className="filter-form tuition-entity-picker"><input type="hidden" name="setup" value="collections"/>{query.location&&<input type="hidden" name="location" value={query.location}/>}<label>{tr(locale,'Titular de los cobros','Payment recipient','Titular dos recebimentos')}<select name="billing_entity" defaultValue={entity.id}>{entities.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label><button className="button button-outline">{tr(locale,'Ver opciones','View options','Ver opções')}</button></form>}
   <div className="tuition-recipient"><Landmark size={22} aria-hidden/><div><h3>{entity.name}</h3><p>{country} / EUR</p><p>{entityLocations.map(l=>l.name).join(', ')}</p></div></div>
   {online&&<div className="tuition-provider-grid">
    {stripeEnabled&&<section className="tuition-provider" aria-labelledby="stripe-title" data-preferred={entity.preferred_tuition_provider==='stripe'}>
     <div className="tuition-provider-heading"><h3 id="stripe-title">Stripe</h3><span className={`status-pill ${stripeReady?'good':''}`}>{stripeReady?tr(locale,'Conectado','Connected','Ligado'):stripe?tr(locale,'Revisar conexión','Check connection','Verificar ligação'):tr(locale,'Sin conectar','Not connected','Por ligar')}</span></div>
     <p>{tr(locale,'Las mensualidades, los meses sueltos y las matrículas se cobran en la cuenta de tu academia.','Monthly fees, single months and enrolment go to your academy’s account.','As mensalidades, os meses avulsos e as inscrições são cobrados na conta da sua academia.')}</p>
     {entity.preferred_tuition_provider==='stripe'&&<p className="tuition-selected"><CheckCircle2 size={16} aria-hidden/>{tr(locale,'Preferido para nuevas cuotas','Preferred for new memberships','Preferido para novas quotas')}</p>}
      {stripeReady?preference('stripe'):stripe?.charges_enabled&&!connectReady()?<p role="status">{tr(locale,'Falta verificar la recepción de pagos en gymindex. Aún no puedes cobrar.','Payment notifications still need verification in gymindex. Payments are paused.','Falta verificar as notificações de pagamento no gymindex. Os pagamentos estão suspensos.')}</p>:<ActionForm action={stripeAction} locale={locale} label={stripe?tr(locale,'Completar alta en Stripe','Complete Stripe setup','Concluir registo no Stripe'):tr(locale,'Configurar Stripe','Set up Stripe','Configurar Stripe')} disabled={!writable}>
       <input type="hidden" name="locale" value={locale}/><input type="hidden" name="organization_id" value={org.id}/><input type="hidden" name="kind" value="connect"/><input type="hidden" name="target_id" value={entity.id}/><input type="hidden" name="request_id" value={crypto.randomUUID()}/>
      </ActionForm>}
    </section>}
    {squareEnabled&&squareEnvironment&&<section className="tuition-provider" aria-labelledby="square-title" data-preferred={entity.preferred_tuition_provider==='square'}>
     <div className="tuition-provider-heading"><h3 id="square-title">Square</h3><span className={`status-pill ${squareReady?'good':''}`}>{squareReady?tr(locale,'Conectado','Connected','Ligado'):squareConnected?mapped.length?tr(locale,'Cobros no habilitados','Payments not enabled','Cobranças não ativadas'):tr(locale,'Falta asignar sede','Assign a location','Falta associar local'):square?tr(locale,'Revisar conexión','Check connection','Verificar ligação'):tr(locale,'Sin conectar','Not connected','Por ligar')}</span></div>
     <p>{tr(locale,'Mensualidades, meses sueltos y matrículas con tarjeta.','Card payments for monthly plans, single months and enrolment.','Mensalidades, meses avulsos e inscrições com cartão.')}</p>
     {entity.preferred_tuition_provider==='square'&&<p className="tuition-selected"><CheckCircle2 size={16} aria-hidden/>{tr(locale,'Preferido para nuevas cuotas','Preferred for new memberships','Preferido para novas quotas')}</p>}
      {squareReady?preference('square'):!squareConnected&&writable&&<SquareConnect locale={locale} entity={entity.id} connected={Boolean(square)} environment={squareEnvironment}/>}
      {square?.last_error&&<p role="alert" className="tuition-unavailable">{tr(locale,'Hay que verificar la conexión. Tus cuotas y pagos se conservan.','The connection needs verification. Your memberships and payments are preserved.','É necessário verificar a ligação. As quotas e os pagamentos estão preservados.')}</p>}
    </section>}
   </div>}
   {squareEnabled&&squareConnected&&<details className="app-details tuition-location-mapping" open={mapped.length<entityLocations.length}>
    <summary>{tr(locale,'Sedes vinculadas a Square','Locations linked to Square','Locais associados ao Square')} ({mapped.length}/{entityLocations.length})</summary>
    <p className="field-hint">{tr(locale,'Relaciona cada sede con su local en Square para que los cobros lleguen al lugar correcto.','Match each location to its Square location so payments go to the right place.','Associe cada local ao respetivo local no Square para encaminhar os pagamentos corretamente.')}</p>
    {entityLocations.map(location=><ActionForm key={location.id+(assignments.find(a=>a.location_id===location.id)?.square_location_id||'')} action={squareAction} locale={locale} label={tr(locale,'Guardar sede','Save location','Guardar local')} disabled={!writable}>
     <input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="assign"/><input type="hidden" name="location_id" value={location.id}/>
     <label>{location.name}<select name="square_location" required defaultValue={assignments.find(a=>a.location_id===location.id)?.square_location_id||''}><option value="" disabled>{tr(locale,'Selecciona el local de Square','Select the Square location','Selecione o local Square')}</option>{available.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
    </ActionForm>)}
   </details>}
   <div className="tuition-manual"><div><h3>{tr(locale,'Efectivo o transferencia','Cash or bank transfer','Dinheiro ou transferência')}</h3>
    <p>{online?tr(locale,'Registra el pago sin conectar una cuenta bancaria.','Record payments without connecting a bank account.','Registe o pagamento sem ligar uma conta bancária.'):tr(locale,'Elige al alumno al crear la cuota. Cuando pague, pulsa «Registrar pago» en la lista de cuotas.','Select the student when creating the fee. When they pay, choose “Record payment” in the fee list.','Selecione o aluno ao criar a quota. Quando pagar, escolha «Registar pagamento» na lista de quotas.')}</p>
    {!online&&changeManual&&<p>{tr(locale,'El método guardado no está disponible. Puedes cambiarlo para las nuevas cuotas.','Your saved method is unavailable. You can change it for new fees.','O método guardado está indisponível. Pode alterá-lo para as novas quotas.')}</p>}
   </div>{online||changeManual?preference('manual'):writable&&entityLocations.length>0&&<Link className="button button-blue" href={base+'/payments?view=new'}>{tr(locale,'Crear una cuota','Create a fee','Criar uma quota')}</Link>}</div>
   {(online||changeManual)&&<p className="tuition-preservation"><CheckCircle2 size={18} aria-hidden/>{tr(locale,'Esta preferencia se aplica a nuevas cuotas. Los contratos, tarjetas y períodos pagados existentes mantienen su proveedor.','This preference applies to new memberships. Existing contracts, cards and paid periods keep their provider.','Esta preferência aplica-se a novas quotas. Os contratos, cartões e períodos pagos existentes mantêm o fornecedor.')}</p>}
   {square&&squareEnvironment&&writable&&<details className="app-details"><summary>{tr(locale,'Gestionar conexión Square','Manage Square connection','Gerir ligação Square')}</summary><SquareConnect locale={locale} entity={entity.id} connected environment={squareEnvironment}/>
    <details className="app-details"><summary>{tr(locale,'Desconectar Square','Disconnect Square','Desligar Square')}</summary><p>{tr(locale,'Revoca el acceso de gymindex. Las suscripciones siguen en Square: desconectar no las cancela. Gestiona allí cualquier cobro pendiente.','Revoke gymindex access. Subscriptions remain in Square: disconnecting does not cancel them. Manage outstanding charges there.','Revoga o acesso do gymindex. As subscrições continuam no Square: desligar não as cancela. Gira lá as cobranças pendentes.')}</p><ActionForm action={squareAction} locale={locale} label={tr(locale,'Revocar acceso','Revoke access','Revogar acesso')}><input type="hidden" name="locale" value={locale}/><input type="hidden" name="operation" value="disconnect"/><input type="hidden" name="entity_id" value={entity.id}/></ActionForm></details>
   </details>}
  </>}
  {unassigned.length>0&&<section className="app-editor" id="billing-entities"><h3>{tr(locale,'Sedes sin titular de cobros','Locations without a payment recipient','Locais sem titular dos recebimentos')}</h3><p className="field-hint">{tr(locale,'Indica la empresa o persona que recibe los pagos en cada sede.','Specify the business or person receiving payments at each location.','Indique a empresa ou pessoa que recebe os pagamentos em cada local.')}</p>
   {unassigned.map(location=><details className="app-details" key={location.id} open={unassigned.length===1}><summary>{location.name}</summary>
    {entities.length>0&&<ActionForm action={billingAction} locale={locale} label={tr(locale,'Usar este titular','Use this recipient','Usar este titular')} disabled={!writable}>
     <ContextFields locale={locale} org={org.id} operation="assign-entity"/><input type="hidden" name="location_id" value={location.id}/>
     <label>{tr(locale,'Usar un titular ya configurado','Use an existing recipient','Usar um titular já configurado')}<select name="entity_id" required defaultValue=""><option value="" disabled>{tr(locale,'Elige el titular','Choose the recipient','Escolha o titular')}</option>{entities.map(e=><option key={e.id} value={e.id}>{e.name} ({new Intl.DisplayNames([locale],{type:'region'}).of(e.country)})</option>)}</select></label>
     <p className="field-hint">{tr(locale,'Elige esta opción si la misma persona o empresa recibe los pagos de ambas sedes. Compartirán conexión y preferencia de cobro.','Choose this when the same person or business receives payments for both locations. They will share the connection and collection preference.','Escolha esta opção se a mesma pessoa ou empresa recebe os pagamentos dos dois locais. Partilharão a ligação e a preferência de cobrança.')}</p>
    </ActionForm>}
    <details className="app-details" open={!entities.length}><summary>{tr(locale,'Crear otro titular','Create a new recipient','Criar outro titular')}</summary><ActionForm action={billingAction} locale={locale} label={tr(locale,'Guardar titular','Save recipient','Guardar titular')} disabled={!writable}>
    <ContextFields locale={locale} org={org.id} operation="entity" id={crypto.randomUUID()}/><input type="hidden" name="location_id" value={location.id}/>
    <label>{tr(locale,'Nombre del titular','Recipient name','Nome do titular')}<input name="name" minLength={2} maxLength={100} required/></label>
    <label>{tr(locale,'País del titular','Recipient country','País do titular')}<select name="country" defaultValue={org.country}>{recipientCountries.map(code=><option key={code} value={code}>{new Intl.DisplayNames([locale],{type:'region'}).of(code)}</option>)}</select></label>
    <p className="field-hint">{tr(locale,'Las cuotas se registran en euros (EUR).','Fees are recorded in euros (EUR).','As quotas são registadas em euros (EUR).')}</p>
   </ActionForm></details></details>)}
  </section>}
  <div className="tuition-saas-note"><CreditCard size={18} aria-hidden/><p>{tr(locale,'Tu suscripción a gymindex se gestiona por separado con Stripe.','Your gymindex subscription is managed separately with Stripe.','A sua subscrição do gymindex é gerida separadamente pelo Stripe.')} <Link href={`${base}/settings`}>{tr(locale,'Ver mi suscripción','View my subscription','Ver a minha subscrição')}</Link></p></div>
 </section>;
}
