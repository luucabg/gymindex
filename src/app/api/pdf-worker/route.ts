import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
export const runtime='nodejs';
let worker:Promise<string>|undefined;
export async function GET(){
 worker??=readFile(join(process.cwd(),'node_modules/pdfjs-dist/build/pdf.worker.min.mjs'),'utf8');
 return new Response(await worker,{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}});
}
