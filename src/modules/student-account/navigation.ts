import type {Locale} from '../../content/public-site';

type TrainingSection='progress'|'attendance'|'account'|'sharing';
type TrainingQuery={page:number;academy?:string};
type School={student_id:string;organization_id:string;academy:string;location:string};
const schoolId=/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function trainingQuery(query:{page?:string|string[];academy?:string|string[]}):TrainingQuery{
 const page=typeof query.page==='string'&&/^\d+$/.test(query.page)?Math.min(10000,Number(query.page)):0;
 const academy=typeof query.academy==='string'&&schoolId.test(query.academy)?query.academy.toLowerCase():undefined;
 return {page,academy};
}

export function trainingHref(locale:Locale,section:TrainingSection,query:TrainingQuery={page:0}){
 const params=new URLSearchParams();
 if(section==='attendance'&&query.academy)params.set('academy',query.academy);
 if(query.page>0)params.set('page',String(query.page));
 return '/'+locale+'/training'+(section==='progress'?'':'/'+section)+(params.size?'?'+params:'');
}

export function lastPage(total:number){
 return Math.max(0,Math.ceil(total/30)-1);
}

export function shareOptions(academies:School[],archives:School[],shares:{source:string;target:string}[]){
 const sources=[...archives,...academies.filter(a=>!archives.some(copy=>copy.student_id===a.student_id))];
 return sources.map(source=>({
  source,targets:academies.filter(target=>target.organization_id!==source.organization_id&&
    !shares.some(s=>s.source===source.student_id&&s.target===target.student_id))
 })).filter(({targets})=>targets.length>0);
}
