// Applies pending migrations only to the named local Docker database.
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
const args=['exec','-i','supabase_db_gymindex-local','psql','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres','-At'];
const sql=input=>execFileSync('docker',args,{input,encoding:'utf8',timeout:120000});
const versions=new Set(sql('select version from supabase_migrations.schema_migrations;').trim().split(/\r?\n/));
for(const file of readdirSync('supabase/migrations').filter(f=>/^\d+_[a-z_]+\.sql$/.test(f)).sort()){
 const version=file.split('_')[0];if(versions.has(version))continue;
 sql(`begin;\n${readFileSync('supabase/migrations/'+file,'utf8')}\ninsert into supabase_migrations.schema_migrations(version) values('${version}');\ncommit;`);
 console.log('Applied locally:',file);
}
sql("notify pgrst,'reload schema';");
