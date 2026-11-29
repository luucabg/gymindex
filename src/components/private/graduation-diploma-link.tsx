import {Download} from 'lucide-react';
import {tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';

export function GraduationDiplomaLink({locale, student, history}: {locale: Locale; student: string; history: number}) {
  const query = new URLSearchParams({locale, student, history: String(history)});
  return <a className="button button-outline graduation-diploma-link" href={`/api/graduation-diploma?${query}`}>
    <Download size={16} aria-hidden/>
    {tr(locale, 'Descargar diploma', 'Download diploma', 'Descarregar diploma')}
  </a>;
}
