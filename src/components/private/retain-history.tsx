import Link from 'next/link';
import {LEGAL_VERSION} from '@/content/legal/version';
import {ActionForm} from './action-form';
import {ContextFields} from './fields';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
import {studentAccountAction} from '@/modules/student-account/actions';

export function RetainHistory({locale,student}:{locale:Locale;student:string}){
 const t=(es:string,en:string,pt:string)=>tr(locale,es,en,pt);
 return <div className="personal-history-choice"><h4>{t('Llévate tu trayectoria contigo','Keep your journey with you','Leve o seu percurso consigo')}</h4><p>{t('Guarda los cinturones y ascensos de esta academia en tu cuenta, aunque te marches o la academia deje gymindex.','Save this academy’s belts and promotions in your account, even if you leave or the academy stops using gymindex.','Guarde os cintos e graduações desta academia na sua conta, mesmo que saia ou a academia deixe o gymindex.')}</p><ActionForm locale={locale} action={studentAccountAction} label={t('Conservar mi historial','Keep my history','Conservar o meu histórico')}><ContextFields locale={locale} operation="retain"/><input type="hidden" name="version" value={LEGAL_VERSION}/><input type="hidden" name="student" value={student}/><label className="choice"><input type="checkbox" name="confirmed" required/><span>{t('Quiero conservar mi copia personal y acepto las ','I want to keep my personal copy and accept the ','Quero conservar a minha cópia pessoal e aceito as ')}<Link href={`/${locale}/student-terms?version=${LEGAL_VERSION}`} target="_blank" rel="noreferrer">{t('condiciones de conservación','retention terms','condições de conservação')}</Link>.</span></label></ActionForm></div>;
}
