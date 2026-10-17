import {csvCell} from './payments/money.ts';
export const IMPORT_MAX_BYTES = 128 * 1024;
export const IMPORT_MAX_ROWS = 250;
export type ImportRow = {line:number;external_id:string;name:string;discipline:string;grade:string;active:string};
export type ImportItem = ImportRow & {status:string;warning:boolean;student_id:string|null};
export type ImportReport = {items:ImportItem[];ready:number;existing:number;invalid:number;warnings:number;created:number;available:number;blocked_reason:string|null};

const headers:Record<string,keyof Omit<ImportRow,'line'>> = {
 external_id:'external_id',id_externo:'external_id',name:'name',nombre:'name',nome:'name',
 discipline:'discipline',disciplina:'discipline',modalidade:'discipline',grade:'grade',grado:'grade',grau:'grade',
 active:'active',activo:'active',ativo:'active',
};

// Strict CSV subset: comma or semicolon, quoted fields, escaped quotes, UTF-8.
// Never infer an identity from a name or silently discard unknown columns.
export function parseStudentCsv(input:string):ImportRow[] {
 if(new TextEncoder().encode(input).length>IMPORT_MAX_BYTES)throw new Error('file_size');
 const text=input.replace(/^\uFEFF/,'');
 const first=text.split(/\r?\n/,1)[0];
 const delimiter=first.includes(';')?';':',';
 const records:{cells:string[];line:number}[]=[];
 let cells:string[]=[],cell='',quoted=false,closed=false,line=1,start=1;
 const pushCell=()=>{cells.push(cell.trim());cell='';closed=false;};
 const pushRow=()=>{pushCell();if(cells.some(Boolean))records.push({cells,line:start});cells=[];if(records.length>IMPORT_MAX_ROWS+1)throw new Error('row_limit');};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else{cell+=c;if(c==='\n')line++;}continue;}
  if(c===delimiter){pushCell();continue;}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;pushRow();line++;start=line;continue;}
  if(closed){if(c===' '||c==='\t')continue;throw new Error('csv_syntax');}
  if(c==='"'){if(cell.trim())throw new Error('csv_syntax');cell='';quoted=true;continue;}
  cell+=c;
 }
 if(quoted)throw new Error('csv_syntax');
 if(cell||cells.length||closed)pushRow();
 const header=records.shift();if(!header||!records.length)throw new Error('empty_file');
 const keys=header.cells.map(h=>headers[h.toLowerCase()]);
 if(keys.some(k=>!k)||new Set(keys).size!==keys.length||!['external_id','name','discipline'].every(k=>keys.includes(k as typeof keys[number])))throw new Error('csv_columns');
 return records.map(record=>{
  if(record.cells.length!==keys.length)throw new Error('csv_columns');
  const row:ImportRow={line:record.line,external_id:'',name:'',discipline:'',grade:'',active:'true'};
  keys.forEach((key,i)=>{row[key]=record.cells[i];});
  const active=row.active.toLowerCase();
  row.active=['','true','1','si','sí','yes','sim'].includes(active)?'true':['false','0','no','não','nao'].includes(active)?'false':active;
  return row;
 });
}

export function studentCsvTemplate(locale:string,discipline:string):string {
 const header=locale==='en'?'external_id,name,discipline,grade,active':locale==='pt'?'id_externo,nome,disciplina,grau,ativo':'id_externo,nombre,disciplina,grado,activo';
 return '\uFEFF'+header+'\r\n001,'+csvCell('Alex Ejemplo')+','+csvCell(discipline)+',,true\r\n';
}
