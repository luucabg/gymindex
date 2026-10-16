import {readFile,writeFile} from 'node:fs/promises';
import {parseEnv} from 'node:util';
const services=parseEnv(await readFile('.env.services.local','utf8'));
for(const name of ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY']){
 if(!services[name])throw new Error(`Falta ${name} en el archivo local. No compartas su valor por el chat.`);
}
let existing={};try{existing=parseEnv(await readFile('.env.local','utf8'));}catch(error){if(error.code!=='ENOENT')throw error;}
const template=parseEnv(await readFile('.env.example','utf8'));
const values={...template,...existing};
for(const key of Object.keys(template)){if(services[key])values[key]=services[key];}
const output=Object.entries(values).map(([key,value])=>{
 if(/[\r\n"\\]/.test(value))throw new Error(`Formato no admitido en ${key}. Configura el valor directamente en .env.local.`);
 return `${key}="${value}"`;
}).join('\n')+'\n';
await writeFile('.env.local',output,{mode:0o600});console.log('Configuración local guardada. No se han mostrado credenciales.');
