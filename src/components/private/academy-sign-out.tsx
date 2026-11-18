'use client';

import type {ReactNode} from 'react';
import type {Locale} from '@/content/public-site';
import {signOut} from '@/modules/auth/actions';
import {clearAttendanceDrafts} from './attendance-draft';

export function AcademySignOut({locale,children,className}:{locale:Locale;children:ReactNode;className?:string}) {
 return <form action={signOut} onSubmit={clearAttendanceDrafts} className={className}>
  <input type="hidden" name="locale" value={locale}/>{children}
 </form>;
}
