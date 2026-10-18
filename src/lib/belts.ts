import type {Locale} from '../content/public-site';

export type BeltPreset={key:string;value:string;es:string;en:string;pt:string;color:string;accent?:string;group:'general'|'kids'|'senior';min:number;max:number;aliases:string[]};
const belt=(key:string,value:string,es:string,pt:string,color:string,aliases:string[]=[],group:BeltPreset['group']='general',max=4,min=0,accent?:string):BeltPreset=>({key,value,es,en:value,pt,color,aliases:[key,value,es,pt,...aliases],group,min,max,accent});
// IBJJF General Graduation System, June 2026. These are recording options, not promotion eligibility rules.
export const bjjBelts:BeltPreset[]=[
 belt('white','White','Blanco','Branco','#f4f5f7',['blanca','branca']),
 belt('blue','Blue','Azul','Azul','#326fbd'),
 belt('purple','Purple','Morado','Roxo','#7853a0',['violeta','morada','roxa']),
 belt('brown','Brown','Marrón','Castanho','#825a3c',['marron','marrom','castanha']),
 belt('black','Black','Negro','Preto','#242c36',['negra','preta'],'general',6),
 ...[
  ['grey','Grey','Gris','Cinzento','#949ba5','gray','cinza'],
  ['yellow','Yellow','Amarillo','Amarelo','#edc94d','amarilla','amarela'],
  ['orange','Orange','Naranja','Laranja','#e89440'],
  ['green','Green','Verde','Verde','#348362'],
 ].flatMap(([key,en,es,pt,color,...aliases])=>[
  belt(`${key}-white`,`${en} / White`,`${es} / blanco`,`${pt} / branco`,color,aliases.flatMap(a=>['white','blanco','branco'].map(v=>`${a} ${v}`)),'kids',11,0,'#f4f5f7'),
  belt(key,en,es,pt,color,aliases,'kids',11),
  belt(`${key}-black`,`${en} / Black`,`${es} / negro`,`${pt} / preto`,color,aliases.flatMap(a=>['black','negro','preto'].map(v=>`${a} ${v}`)),'kids',11,0,'#242c36'),
 ]),
 belt('red-black','Red / Black','Rojo / negro','Vermelho / preto','#bd4141',[],'senior',7,7,'#242c36'),
 belt('red-white','Red / White','Rojo / blanco','Vermelho / branco','#bd4141',[],'senior',8,8,'#f4f5f7'),
 belt('red','Red','Rojo','Vermelho','#bd4141',['roja','vermelha'],'senior',10,9),
];
export const normalizeBelt=(value:string)=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').trim().toLowerCase().replace(/[\s/\-]+/g,'-');
export const isBjj=(discipline:string)=>['bjj','bjj-gi','jiu-jitsu','jiujitsu','brazilian-jiu-jitsu','jiu-jitsu-brasileno','jiu-jitsu-brasileiro'].includes(normalizeBelt(discipline));
export function beltPreset(grade:string){const key=normalizeBelt(grade);return bjjBelts.find(b=>b.aliases.some(alias=>normalizeBelt(alias)===key));}
export function beltName(grade:string,locale:Locale){return beltPreset(grade)?.[locale]||grade;}
export function beltPaint(grade:string,custom?:string|null){return beltPreset(grade)?.color||(/^#[0-9a-f]{6}$/i.test(custom||'')?custom!:'#98a3b5');}
export const isGrappling=(discipline:string)=>['grappling','no-gi','nogi','grappling-no-gi'].includes(normalizeBelt(discipline));
export function beltOptions(discipline:string){return isGrappling(discipline)?[]:isBjj(discipline)?bjjBelts:bjjBelts.filter(b=>!b.accent&&b.group!=='senior').map(b=>({...b,min:0,max:20,group:'general' as const}));}
export function degreeText(degrees:number,locale:Locale){return locale==='es'?`${degrees} ${degrees===1?'grado':'grados'}`:locale==='pt'?`${degrees} ${degrees===1?'grau':'graus'}`:`${degrees} ${degrees===1?'degree':'degrees'}`;}

// This records an instructor's decision, never determines eligibility by attendance.
export function nextBjjRank(grade:string,degrees:number){
 const rank=beltPreset(grade);
 if(!rank||rank.group==='kids'||!Number.isInteger(degrees)||degrees<rank.min||degrees>rank.max)return null;
 if(degrees<rank.max)return {grade:rank.value,degrees:degrees+1};
 const order=['white','blue','purple','brown','black','red-black','red-white','red'];
 const next=bjjBelts.find(b=>b.key===order[order.indexOf(rank.key)+1]);
 return next?{grade:next.value,degrees:next.min}:null;
}
