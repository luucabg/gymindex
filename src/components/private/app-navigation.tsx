"use client";
import {useEffect,useRef,type ReactNode} from "react";
import {usePathname} from "next/navigation";

export function AppNavigation({label,children}:{label:string;children:ReactNode}) {
 const ref=useRef<HTMLElement>(null),path=usePathname();
 useEffect(()=>{
  const nav=ref.current,active=nav?.querySelector('[aria-current="page"]');
  if(!nav||!active||nav.scrollWidth<=nav.clientWidth)return;
  const item=active.getBoundingClientRect(),container=nav.getBoundingClientRect();
  // Move only the horizontal menu, preserving the page's scroll and keyboard focus.
  if(item.left<container.left)nav.scrollLeft+=item.left-container.left;
  else if(item.right>container.right)nav.scrollLeft+=item.right-container.right;
 },[path]);
 return <nav ref={ref} aria-label={label}>{children}</nav>;
}
