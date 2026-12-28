import {csvCell} from './payments/money.ts';
export const IMPORT_MAX_BYTES = 128 * 1024;
export const IMPORT_MAX_ROWS = 250;
export type ImportRow = {line:number;external_id:string;name:string;discipline:string;grade:string;active:string;previous_plan?:string;overdue_amount?:string;paid_from?:string;paid_through?:string;currency?:string};
export type ImportItem = Omit<ImportRow,'overdue_amount'> & {overdue_amount?:number|null;status:string;warning:boolean;student_id:string|null};
export type ImportReport = {items:ImportItem[];ready:number;existing:number;invalid:number;warnings:number;created:number;available:number;blocked_reason:string|null;opening?:{saved:number;debt_total:number;new_debt:number;coverage_total:number;new_coverage:number;review_token:string}};

const headers:Record<string,keyof Omit<ImportRow,'line'>> = {
 external_id:'external_id',id_externo:'external_id',name:'name',nombre:'name',nome:'name',
 discipline:'discipline',disciplina:'discipline',modalidade:'discipline',grade:'grade',grado:'grade',grau:'grade',
 active:'active',activo:'active',ativo:'active',
};
const openingHeaders:Record<string,keyof Omit<ImportRow,'line'>>={previous_plan:'previous_plan',plan_anterior:'previous_plan',plano_anterior:'previous_plan',overdue_amount:'overdue_amount',saldo_pendiente:'overdue_amount',saldo_pendente:'overdue_amount',paid_from:'paid_from',pagado_desde:'paid_from',pago_desde:'paid_from',paid_through:'paid_through',pagado_hasta:'paid_through',pago_ate:'paid_through',currency:'currency',moneda:'currency',moeda:'currency'};

// Strict CSV subset: comma or semicolon, quoted fields, escaped quotes, UTF-8.
// Never infer an identity from a name or silently discard unknown columns.
export function parseStudentCsv(input:string,opening=false):ImportRow[] {
 if(new TextEncoder().encode(input).length>IMPORT_MAX_BYTES)throw new Error('file_size');
 const text=input.replace(/^\uFEFF/,'');
 const first=text.trimStart().split(/[\r\n]/,1)[0];
 const delimiter=first.includes(';')?';':',';
 const records:{cells:string[];line:number}[]=[];
 let cells:string[]=[],cell='',quoted=false,closed=false,line=1,start=1;
 const pushCell=()=>{cells.push(cell.trim());cell='';closed=false;};
 const pushRow=()=>{pushCell();if(cells.some(Boolean))records.push({cells,line:start});cells=[];if(records.length>IMPORT_MAX_ROWS+1)throw new Error('row_limit');};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){
   if(c==='"'){
    if(text[i+1]==='"'){cell+='"';i++;}
    else{quoted=false;closed=true;}
   }else{
    cell+=c;
    if(c==='\n'||(c==='\r'&&text[i+1]!=='\n'))line++;
   }
   continue;
  }
  if(c===delimiter){pushCell();continue;}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;pushRow();line++;start=line;continue;}
  if(closed){if(c===' '||c==='\t')continue;throw new Error('csv_syntax');}
  if(c==='"'){if(cell.trim())throw new Error('csv_syntax');cell='';quoted=true;continue;}
  cell+=c;
 }
 if(quoted)throw new Error('csv_syntax');
 if(cell||cells.length||closed)pushRow();
 const header=records.shift();if(!header||!records.length)throw new Error('empty_file');
 const keys=header.cells.map(h=>headers[h.toLowerCase()]||(opening?openingHeaders[h.toLowerCase()]:undefined));
 if(keys.some(k=>!k)||new Set(keys).size!==keys.length||!['external_id','name','discipline'].every(k=>keys.includes(k as typeof keys[number])))throw new Error('csv_columns');
 if(opening&&!['previous_plan','overdue_amount','paid_from','paid_through','currency'].every(k=>keys.includes(k as typeof keys[number])))throw new Error('opening_columns');
 return records.map(record=>{
  if(record.cells.length!==keys.length)throw new Error('csv_columns');
  const row:ImportRow={line:record.line,external_id:'',name:'',discipline:'',grade:'',active:'true'};
  keys.forEach((key,i)=>{if(key)row[key]=record.cells[i];});
  const active=row.active.toLowerCase();
  row.active=['','true','1','si','sí','yes','sim'].includes(active)?'true':['false','0','no','não','nao'].includes(active)?'false':active;
  if(opening){
   const amount=row.overdue_amount||'';
   if(/^\d{1,6}([.,]\d{1,2})?$/.test(amount)){
    const [whole,fraction='']=amount.replace(',','.').split('.');row.overdue_amount=String(Number(whole)*100+Number(fraction.padEnd(2,'0')));
   }else row.overdue_amount='invalid';
  }
  return row;
 });
}

export function studentCsvTemplate(locale:string,discipline:string,opening=false):string {
 const header=locale==='en'?'external_id,name,discipline,grade,active':locale==='pt'?'id_externo,nome,disciplina,grau,ativo':'id_externo,nombre,disciplina,grado,activo';
 const extra=locale==='en'?'previous_plan,overdue_amount,paid_from,paid_through,currency':locale==='pt'?'plano_anterior,saldo_pendente,pago_desde,pago_ate,moeda':'plan_anterior,saldo_pendiente,pagado_desde,pagado_hasta,moneda';
 return '\uFEFF'+header+(opening?','+extra:'')+'\r\n001,'+csvCell('Alex Ejemplo')+','+csvCell(discipline)+',,true'+(opening?',,0,,,EUR':'')+'\r\n';
}
