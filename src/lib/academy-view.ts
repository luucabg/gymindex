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
