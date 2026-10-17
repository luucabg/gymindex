import type {Locale} from './public-site';
import {tr} from './private-app';
const messages:Record<string,[string,string,string]>={
 ready:['Listo para importar','Ready to import','Pronto para importar'],
 existing:['Ya importado. Se conserva su ficha.','Already imported. Record kept.','Já importado. Ficha mantida.'],
 conflict:['Este ID ya tiene otros datos. Revisa su ficha; no se sobrescribe.','This ID already has different data. Review its record; it will not be overwritten.','Este ID já tem dados diferentes. Reveja a ficha; não será substituída.'],
 invalid_id:['Usa un ID de 1 a 80 caracteres, empezando por letra o número.','Use a 1 to 80 character ID, starting with a letter or number.','Use um ID de 1 a 80 caracteres, começando por letra ou número.'],
 duplicate_id:['ID repetido en este archivo. Asigna uno distinto a cada alumno.','Duplicate ID in this file. Give each student a different ID.','ID repetido neste ficheiro. Atribua um diferente a cada aluno.'],
 invalid_name:['El nombre debe tener entre 2 y 120 caracteres, sin saltos de línea.','Name must have 2 to 120 characters with no line breaks.','O nome deve ter entre 2 e 120 caracteres, sem quebras de linha.'],
 invalid_discipline:['La disciplina no está configurada en tu equipo.','This discipline is not configured for your team.','Esta disciplina não está configurada na sua equipa.'],
 invalid_grade:['El grado debe tener como máximo 60 caracteres, sin saltos de línea.','Grade must have at most 60 characters with no line breaks.','O grau deve ter até 60 caracteres, sem quebras de linha.'],
 invalid_active:['Indica true o false en la columna de activo.','Enter true or false in the active column.','Indique true ou false na coluna ativo.'],
 student_limit:['No hay plazas suficientes para los alumnos activos de este archivo. Reduce el lote o revisa las bajas antes de importar.','Not enough active student places for this file. Reduce the batch or review inactive students before importing.','Não há vagas suficientes para os alunos ativos deste ficheiro. Reduza o lote ou reveja os alunos inativos antes de importar.'],
 review_names:['Revisa los nombres coincidentes y confirma que son personas distintas.','Review matching names and confirm they are different people.','Reveja os nomes coincidentes e confirme que são pessoas diferentes.'],
 invalid_source:['Pon un nombre de lista de entre 2 y 80 caracteres.','Enter a list name of 2 to 80 characters.','Introduza um nome de lista de 2 a 80 caracteres.'],
 file_size:['El archivo supera 128 KB. Divídelo en archivos más pequeños.','The file exceeds 128 KB. Split it into smaller files.','O ficheiro ultrapassa 128 KB. Divida-o em ficheiros mais pequenos.'],
 row_limit:['Importa hasta 250 alumnos por archivo. Mantén el mismo nombre de lista al continuar.','Import up to 250 students per file. Keep the same list name when continuing.','Importe até 250 alunos por ficheiro. Mantenha o mesmo nome da lista ao continuar.'],
 csv_file:['Selecciona un archivo CSV. Puedes descargar la plantilla de esta página.','Choose a CSV file. You can download the template on this page.','Selecione um ficheiro CSV. Pode descarregar o modelo nesta página.'],
 file_encoding:['Guarda el archivo como CSV UTF-8 y vuelve a seleccionarlo.','Save the file as CSV UTF-8 and select it again.','Guarde o ficheiro como CSV UTF-8 e selecione-o novamente.'],
 empty_file:['El archivo no contiene alumnos. Rellena la plantilla antes de subirla.','The file has no students. Fill in the template before uploading it.','O ficheiro não contém alunos. Preencha o modelo antes de o carregar.'],
 csv_syntax:['El formato CSV tiene comillas sin cerrar o mal colocadas. Vuelve a exportarlo desde tu hoja de cálculo.','The CSV has unclosed or misplaced quotes. Export it again from your spreadsheet.','O CSV tem aspas abertas ou mal colocadas. Exporte-o novamente da sua folha de cálculo.'],
 csv_columns:['Usa las columnas de la plantilla y el mismo número de columnas en cada fila. Este importador no acepta saldos ni cuotas.','Use the template columns and the same column count on every row. This importer does not accept balances or fees.','Use as colunas do modelo e o mesmo número de colunas em cada linha. Este importador não aceita saldos nem quotas.'],
};
export function importMessage(locale:Locale,code:string){return messages[code]?tr(locale,...messages[code]):tr(locale,'No se pudo revisar el archivo. Comprueba el formato y vuelve a intentarlo.','The file could not be reviewed. Check its format and try again.','Não foi possível rever o ficheiro. Verifique o formato e tente novamente.');}
