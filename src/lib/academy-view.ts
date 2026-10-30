// The URL owns the view, so separate tabs can work in different locations.
export function academyHref(href:string,pathname:string,location:string|null){
 if(!location||href.startsWith('#'))return href;
 const base=pathname.match(/^\/(es|en|pt)\/app\/o\/[^/]+/)?.[0];
 if(!base)return href;
 const url=new URL(href,'http://local'+pathname);
 if(url.origin!=='http://local'||!(url.pathname===base||url.pathname.startsWith(base+'/'))||url.searchParams.has('location'))return href;
 url.searchParams.set('location',location);
 return url.pathname+url.search+url.hash;
}

// Carry only list filters, never a caller-supplied redirect URL.
export function studentListSearch(input:string|Record<string,string|undefined>){
 const source=new URLSearchParams(typeof input==='string'?input:Object.entries(input).filter((entry):entry is [string,string]=>Boolean(entry[1]))),result=new URLSearchParams();
 for(const key of ['q','location','discipline','status','page','sort','direction']){
  const value=source.get(key);
  if(key==='sort'&&!['name','sports','location','status'].includes(value||''))continue;
  if(key==='direction'&&!['asc','desc'].includes(value||''))continue;
  if(value)result.set(key,value.slice(0,key==='q'?80:120));
 }
 return result.toString();
}

export function classListSearch(input:string|Record<string,string|undefined>){
 const source=new URLSearchParams(typeof input==='string'?input:Object.entries(input).filter((entry):entry is [string,string]=>Boolean(entry[1]))),result=new URLSearchParams();
 for(const key of ['q','location','page']){const value=source.get(key);if(value)result.set(key,value.slice(0,key==='q'?80:120));}
 const view=source.get('view');if(view&&['week','sessions','history','pending'].includes(view))result.set('view',view);
 return result.toString();
}
