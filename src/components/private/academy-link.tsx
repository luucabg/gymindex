'use client';
import NextLink,{useLinkStatus} from 'next/link';
import {usePathname,useSearchParams} from 'next/navigation';
import type {ComponentProps} from 'react';
import {academyHref} from '@/lib/academy-view';

export function PendingHint(){const {pending}=useLinkStatus();return <span aria-hidden="true" className="navigation-pending" data-pending={pending}/>;}
export default function AcademyLink({href,children,navKey,preserveLocation=true,...props}:Omit<ComponentProps<typeof NextLink>,'href'>&{href:string;navKey?:string;preserveLocation?:boolean}){
 const pathname=usePathname(),query=useSearchParams();
 const section=pathname.split('/')[5]||'overview';
 const current=navKey?(section===navKey?'page':section==='recognition'&&navKey==='settings'?'location':undefined):props['aria-current'];
 return <NextLink {...props} href={preserveLocation?academyHref(href,pathname,query.get('location')):href} aria-current={current}>{children}<PendingHint/></NextLink>;
}
