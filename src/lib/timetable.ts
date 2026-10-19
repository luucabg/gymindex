export type TimeSlot={id:string;weekdays:number[];start_time:string;duration_minutes:number;reminder_minutes:number;active:boolean};
export const classColors=['blue','green','violet','amber','rose','slate'] as const;
export function timeMinutes(time:string){const [h,m]=time.split(':').map(Number);return h*60+m;}
export function endTime(time:string,duration:number){const end=timeMinutes(time)+duration;return `${String(Math.floor(end/60)%24).padStart(2,'0')}:${String(end%60).padStart(2,'0')}${end>=1440?' (+1)':''}`;}
export function overlappingSlots<T extends TimeSlot>(slots:T[]):T[][]{
 const groups:T[][]=[];let end=-1;
 for(const slot of [...slots].sort((a,b)=>a.start_time.localeCompare(b.start_time)||a.id.localeCompare(b.id))){
  const start=timeMinutes(slot.start_time);if(start>=end){groups.push([]);end=-1;}
  groups.at(-1)!.push(slot);end=Math.max(end,start+slot.duration_minutes);
 }return groups;
}
