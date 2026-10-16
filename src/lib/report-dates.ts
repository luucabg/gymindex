export function validReportRange(from:string,to:string):boolean {
 const validDate=(value:string)=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000-'))return false;
  const timestamp=Date.parse(value);
  return Number.isFinite(timestamp)&&new Date(timestamp).toISOString().slice(0,10)===value;
 };
 if(!validDate(from)||!validDate(to))return false;
 const days=(Date.parse(to)-Date.parse(from))/86400000;
 return days>=0&&days<=366;
}
