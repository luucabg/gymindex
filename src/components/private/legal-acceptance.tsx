import Link from 'next/link';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {LEGAL_VERSION} from '@/content/legal/version';

export function LegalAcceptance({locale,academy=false}:{locale:Locale;academy?:boolean}){
 return <div className="legal-acceptance">
  <input type="hidden" name="terms_version" value={LEGAL_VERSION}/>
  <label><input type="checkbox" name="terms_accepted" required/><span>
   {tr(locale,'Acepto las ','I accept the ','Aceito as ')}
   <Link href={`/${locale}/legal/terms?version=${LEGAL_VERSION}`} target="_blank" rel="noreferrer">{tr(locale,'condiciones de contratación','subscription terms','condições de subscrição')}</Link>
   {academy&&<>{tr(locale,' y el ',' and the ',' e o ')}<Link href={`/${locale}/legal/processing?version=${LEGAL_VERSION}`} target="_blank" rel="noreferrer">{tr(locale,'acuerdo de tratamiento de datos','data processing agreement','acordo de tratamento de dados')}</Link>{tr(locale,', en nombre de la academia a la que represento.',', on behalf of the academy I represent.',', em nome da academia que represento.')}</>}
   {!academy&&'.'}
  </span></label>
  <p className="field-hint">{tr(locale,'Consulta cómo tratamos tus datos en la ','Read how we use your data in the ','Consulte como tratamos os seus dados na ')}<Link href={`/${locale}/legal/privacy?version=${LEGAL_VERSION}`} target="_blank" rel="noreferrer">{tr(locale,'política de privacidad','privacy notice','política de privacidade')}</Link>.</p>
 </div>;
}
