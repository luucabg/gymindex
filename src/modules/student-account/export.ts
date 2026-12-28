// Match the server-side page size and the existing 1,000-page export budget.
export async function collectSportsHistory<T extends {student_id:string;id:number}>(
 read:(page:number)=>Promise<{total:number;items:T[]}>
):Promise<{items:T[]}|{error:'too_large'|'changed'}>{
 const items:T[]=[],seen=new Set<string>();
 let expected:number|undefined;
 for(let page=0;page<1000;page++){
  const batch=await read(page);
  expected??=batch.total;
  if(expected>30000)return {error:'too_large'};
  if(batch.total!==expected||batch.items.length!==Math.min(30,expected-items.length))return {error:'changed'};
  for(const entry of batch.items){
   const key=entry.student_id+':'+entry.id;
   if(seen.has(key))return {error:'changed'};
   items.push(entry);seen.add(key);
  }
  if(items.length===expected)return {items};
 }
 return {error:'too_large'};
}
