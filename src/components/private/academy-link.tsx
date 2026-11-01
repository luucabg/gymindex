'use client';
import NextLink,{useLinkStatus} from 'next/link';
import {usePathname,useSearchParams} from 'next/navigation';
import type {ComponentProps} from 'react';
import {academyHref} from '@/lib/academy-view';

export function PendingHint(){const {pending}=useLinkStatus();return <span aria-hidden="true" className="navigation-pending" data-pending={pending}/>;}
export default function AcademyLink({href,children,navKey,preserveLocation=true,onNavigate,...props}:Omit<ComponentProps<typeof NextLink>,'href'>&{href:string;navKey?:string;preserveLocation?:boolean}){
 const pathname=usePathname(),query=useSearchParams();
 const section=pathname.split('/')[5]||'overview';
 const current=navKey?(section===navKey?'page':section==='recognition'&&navKey==='settings'?'location':undefined):props['aria-current'];
 const destination=preserveLocation?academyHref(href,pathname,query.get('location')):href;
 // Private pages require authenticated server work. Load them when chosen.
 return <NextLink prefetch={false} {...props} href={destination} aria-current={current} onNavigate={onNavigate||((event)=>{
  const url=new URL(destination,location.href);
  if(url.hash&&url.origin===location.origin&&url.pathname===location.pathname&&url.search===location.search&&!props.replace&&props.scroll!==false){
   // Native fragment navigation also notifies expandable sections and dialogs.
   event.preventDefault();
   if(location.hash===url.hash)window.dispatchEvent(new HashChangeEvent('hashchange'));
   else location.hash=url.hash;
  }
 })}>{children}<PendingHint/></NextLink>;
}
