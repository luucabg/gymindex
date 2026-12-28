import {checked,type OrganizationContext,type Session} from './data';

// Keep past marks even for archived pupils. Page the three reads in stable
// order, independently of the REST row cap and the size of the active list.
async function pages<T>(read:(start:number,end:number)=>PromiseLike<{
  data:T[]|null;count:number|null;error:{code?:string}|null;
}>) {
  const rows:T[]=[];
  do {
    const result=await read(rows.length,rows.length+499);
    const page=checked(result);
    rows.push(...page);
    if(result.count===null)throw new Error('attendance_count_unavailable');
    if(rows.length>=result.count)return rows;
    if(!page.length)throw new Error('attendance_page_incomplete');
  } while(true);
}

export async function attendanceRoster({db,org}:OrganizationContext,session:Session,includeInactive:boolean) {
  const students=()=>db.from('students').select('id,name,photo_id,active',{count:'exact'})
    .eq('organization_id',org.id).eq('location_id',session.location_id).order('name').order('id');
  const [records,people,grades]=await Promise.all([
    pages((start,end)=>db.from('attendance_records').select('student_id,present',{count:'exact'})
      .eq('session_id',session.id).order('student_id').range(start,end)),
    pages((start,end)=>{
      const request=students();
      if(!includeInactive)request.eq('active',true);
      return request.range(start,end);
    }),
    pages((start,end)=>db.from('student_disciplines').select('student_id,grade',{count:'exact'})
      .eq('organization_id',org.id).eq('location_id',session.location_id)
      .eq('discipline',session.discipline).eq('active',true).order('student_id').range(start,end)),
  ]);
  if(!includeInactive&&records.length){
    const active=new Set(people.map(person=>person.id));
    const archived=records.map(record=>record.student_id).filter(id=>!active.has(id));
    // Keep the filter URL short even when a large register is revisited.
    for(let i=0;i<archived.length;i+=75){
      people.push(...checked(await students().in('id',archived.slice(i,i+75))));
    }
    if(archived.length)people.sort((a,b)=>a.name.localeCompare(b.name,org.locale)||a.id.localeCompare(b.id));
  }
  const marks=new Map(records.map(row=>[row.student_id,row.present]));
  const ranks=new Map(grades.map(row=>[row.student_id,row.grade]));
  // student_access_status accepts at most 500 IDs, including inactive pupils.
  const access=[];
  for(let i=0;i<people.length;i+=500){
    access.push(...checked(await db.rpc('student_access_status',{
      p_org:org.id,p_students:people.slice(i,i+500).map(p=>p.id),p_at:session.starts_at,p_discipline:session.discipline,
    })));
  }
  const statuses=new Map(access.map(row=>[row.student_id,row]));
  return people.map(person=>({...person,grade:ranks.get(person.id),present:marks.get(person.id),access:statuses.get(person.id)}));
}
