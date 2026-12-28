import test from 'node:test';
import assert from 'node:assert/strict';
import {parseStudentCsv,studentCsvTemplate,IMPORT_MAX_BYTES} from '../src/lib/student-import.ts';

test('student CSV handles UTF-8, translated columns, delimiters and quoted content',()=>{
 const rows=parseStudentCsv('\uFEFFid_externo;nombre;disciplina;grado;activo\r\n001;"Alex, ""Junior""";BJJ;;sí\r\n002;Bea;Judo;Azul;no\r\n');
 assert.equal(rows[0].name,'Alex, "Junior"');assert.equal(rows[0].external_id,'001');assert.equal(rows[0].active,'true');assert.equal(rows[1].active,'false');assert.equal(rows[1].line,3);
 for(const locale of ['es','en','pt'])assert.equal(parseStudentCsv(studentCsvTemplate(locale,'BJJ'))[0].discipline,'BJJ');
 assert.ok(studentCsvTemplate('es','=1+1').includes('"\'=1+1"'));
 assert.equal(parseStudentCsv('external_id,name,discipline\n001,"Alex\nEjemplo",BJJ')[0].name,'Alex\nEjemplo');
});
test('student CSV reads the first non-empty header and preserves physical line numbers',()=>{
 const [row]=parseStudentCsv('\uFEFF \r\n\tid_externo;nombre;disciplina\r\n001;"Alex, Jr";BJJ');
 assert.equal(row.line,3);
 assert.equal(row.name,'Alex, Jr');
 for(const newline of ['\r','\n','\r\n']){
  const rows=parseStudentCsv(['external_id,name,discipline','001,"A; B','C",BJJ','002,Jo,Judo'].join(newline));
  assert.equal(rows[0].name,'A; B'+newline+'C');
  assert.equal(rows[1].line,4);
 }
});
test('student CSV refuses ambiguous, financial, malformed and excessive input',()=>{
 for(const csv of ['name,discipline\nAlex,BJJ','external_id,name,discipline,debt\n1,Alex,BJJ,10','external_id,name,name,discipline\n1,Alex,Alex,BJJ','external_id,name,discipline\n1,"Alex,BJJ','external_id,name,discipline\n1,"Alex"x,BJJ','external_id,name,discipline\n1,Alex,BJJ,extra'])assert.throws(()=>parseStudentCsv(csv));
 assert.throws(()=>parseStudentCsv(' '.repeat(IMPORT_MAX_BYTES+1)),/file_size/);
 assert.throws(()=>parseStudentCsv('external_id,name,discipline\n'+Array.from({length:251},(_,i)=>`${i},Alex,BJJ`).join('\n')),/row_limit/);
 assert.throws(()=>parseStudentCsv('external_id,name,discipline\n'),/empty_file/);
});
test('opening CSV is opt-in, parses exact cents and keeps invalid amounts for row review',()=>{
 for(const locale of ['es','en','pt']){
  const csv=studentCsvTemplate(locale,'BJJ',true);assert.throws(()=>parseStudentCsv(csv),/csv_columns/);
  assert.equal(parseStudentCsv(csv,true)[0].overdue_amount,'0');
 }
 const csv='external_id;name;discipline;previous_plan;overdue_amount;paid_from;paid_through;currency\n1;Alex;BJJ;Mensual;10,25;2026-01-01;2026-01-31;EUR';
 assert.equal(parseStudentCsv(csv,true)[0].overdue_amount,'1025');
 for(const value of ['-10','1.234,50','=1+1','','NaN','12.345'])assert.equal(parseStudentCsv(csv.replace('10,25',value),true)[0].overdue_amount,'invalid');
 assert.throws(()=>parseStudentCsv(studentCsvTemplate('es','BJJ'),true),/opening_columns/);
});
