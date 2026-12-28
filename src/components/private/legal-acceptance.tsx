import Link from 'next/link';
import type {Locale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import type {AcademyCountry} from '@/lib/geography';
import {LEGAL_VERSION} from '@/content/legal/version';

export function LegalAcceptance({locale,academy=false,student=false,country}:{locale:Locale;country?:AcademyCountry;academy?:boolean;student?:boolean}){
 const query='?version='+LEGAL_VERSION+(country?'&country='+country:'');
 return <div className="legal-acceptance">
  <input type="hidden" name="terms_version" value={LEGAL_VERSION}/>
  <label><input type="checkbox" name="terms_accepted" required/><span>
   {tr(locale,'Acepto las ','I accept the ','Aceito as ')}
   <Link prefetch={false} href={student?`/${locale}/student-terms${query}`:`/${locale}/legal/terms${query}`} target="_blank" rel="noreferrer">{student?tr(locale,'condiciones del área de alumno','student area terms','condições da área de aluno'):tr(locale,'condiciones de contratación','subscription terms','condições de subscrição')}</Link>
   {academy&&<>{tr(locale,' y el ',' and the ',' e o ')}<Link prefetch={false} href={`/${locale}/legal/processing${query}`} target="_blank" rel="noreferrer">{tr(locale,'acuerdo de tratamiento de datos','data processing agreement','acordo de tratamento de dados')}</Link>{tr(locale,', en nombre de la academia a la que represento.',', on behalf of the academy I represent.',', em nome da academia que represento.')}</>}
   {!academy&&'.'}
  </span></label>
  {!academy&&<p className="field-hint"><Link prefetch={false} href={`/${locale}/legal/countries`} target="_blank" rel="noreferrer">{tr(locale,'Disponibilidad y derechos por país','Availability and rights by country','Disponibilidade e direitos por país')}</Link></p>}
  <p className="field-hint">{tr(locale,'Consulta cómo tratamos tus datos en la ','Read how we use your data in the ','Consulte como tratamos os seus dados na ')}<Link prefetch={false} href={`/${locale}/legal/privacy${query}`} target="_blank" rel="noreferrer">{tr(locale,'política de privacidad','privacy notice','política de privacidade')}</Link>.</p>
 </div>;
}
