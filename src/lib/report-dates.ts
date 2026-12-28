// Receipts follow the location's day. Report windows follow the organization's day.
export function calendarDay(timeZone:string,instant=new Date()) {
 return new Intl.DateTimeFormat('sv-SE',{timeZone}).format(instant);
}

// The income series supplies the first day of each month in the team's calendar.
export function incomeReportRange(from:string,today:string) {
 const end=new Date(from+'T00:00:00Z');
 end.setUTCMonth(end.getUTCMonth()+1,0);
 const lastDay=end.toISOString().slice(0,10);
 return {from,to:lastDay<today?lastDay:today};
}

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
