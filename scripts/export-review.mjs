import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lstatSync,readFileSync,readdirSync,mkdirSync,writeFileSync,copyFileSync} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';

// Inclusion is deliberate. Gitignore is not an export boundary.
const roots=['src','tests','scripts','supabase/migrations','public'];
const documents=['README.md','AGENTS.md','docs/PROJECT_STATUS.md','docs/HANDOFF_LATEST.md','docs/ROADMAP.md','docs/BILLING_V3.md','docs/SQUARE_V4_IMPLEMENTACION.md','docs/SQUARE_V4_STATUS.md','docs/SECURITY_CREDENTIALS_REVIEW.md','PROMPT_PILOTO_V5.txt','docs/REVISION_PRODUCTO_V5.md','docs/ACEPTACION_PILOTO_V5.md','docs/OPERATIONS_V5.md','docs/SAAS_DELINQUENCY.md','docs/TRIAL_LIFECYCLE.md','docs/STAGE_B_PLAN.md','docs/STATUS_HISTORY.md','docs/UX_UI_AUDIT.md','docs/LEGAL_REVIEW_2026-10-19.md'];
const configs=['vercel.json','.github/workflows/verify.yml','package.json','package-lock.json','tsconfig.json','next.config.ts','next-env.d.ts','eslint.config.mjs','supabase/config.toml','.env.example','playwright.config.ts','playwright.private.config.ts','playwright.pwa.config.ts','playwright.v3.config.ts','playwright.operations.config.ts','playwright.ux.config.ts'];
const forbidden=/(^|\/)(?:\.[^/]+|node_modules|backups|uploads|sessions|credentials|test-results|playwright-report)(\/|$)|\.local(?:\.|$)|(?:^|\/)(?:backup|dump|secret|credentials)\.(?:json|sql|txt)|\.(?:pem|key|p12|pfx|zip|7z|db|sqlite|log)$/i;
const textExtensions=/\.(?:ts|tsx|js|mjs|json|css|sql|md|toml|txt|svg|webmanifest|html|example|yml|yaml)$/i;
const secretPatterns=[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}/,/\bsb_secret_[A-Za-z0-9_-]{20,}/,/\b(?:ghp_|github_pat_)[A-Za-z0-9_]{20,}/,/\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/,/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/,/postgres(?:ql)?:\/\/[^\s:@]+:[^\s@]{4,}@/,/https?:\/\/[^\s"']+\/pay(?:er)?[^\s"']*#[a-f0-9]{64}/,/\b(?:whsec_|re_)(?!synthetic_)[A-Za-z0-9_-]{24,}/,/\b(?:sq0csp-|sq0atp-|EAAA)[A-Za-z0-9_-]{20,}/];
export function eligible(path){
 if(documents.includes(path)||configs.includes(path))return true;
 return !forbidden.test(path)&&roots.some(root=>path.startsWith(root+'/'))&&(textExtensions.test(path)||/^public\/.*\.(?:png|jpe?g|webp|ico|woff2)$/.test(path));
}
export function inspectText(value){return secretPatterns.some(pattern=>pattern.test(value));}
export function exportReview(root=process.cwd()){
 const selected=[];
 function visit(path){const absolute=join(root,path),stat=lstatSync(absolute);if(stat.isSymbolicLink())throw new Error('Symlinks are not allowed in review exports');if(stat.isDirectory()){for(const name of readdirSync(absolute))visit(path+'/'+name);}else if(eligible(path))selected.push(path);}
 for(const dir of roots)visit(dir);
 for(const file of [...documents,...configs]){try{const stat=lstatSync(join(root,file));if(stat.isSymbolicLink())throw new Error('Symlinks are not allowed in review exports');if(stat.isFile())selected.push(file);}catch(error){if(error.code!=='ENOENT')throw error;}}
 // Validate everything before writing any artifact. Never print matching content.
 const files=[...new Set(selected)].sort().map(path=>{const bytes=readFileSync(join(root,path));if(textExtensions.test(path)&&inspectText(bytes.toString('utf8')))throw new Error('Credential pattern detected in '+path);return{path,bytes,sha256:createHash('sha256').update(bytes).digest('hex')};});
 const destination=resolve(root,'.local','review',new Date().toISOString().replace(/[:.]/g,'-'));mkdirSync(destination,{recursive:true});
 const staging=join(destination,'source');mkdirSync(staging);
 for(const file of files){const output=join(staging,file.path);mkdirSync(dirname(output),{recursive:true});copyFileSync(join(root,file.path),output);}
 writeFileSync(join(staging,'REVIEW_MANIFEST.json'),JSON.stringify(files.map(({path,sha256,bytes})=>({path,sha256,size:bytes.length})),null,2));
 const artifact=join(destination,'gymindex-review.zip');execFileSync('tar',['-acf',artifact,'-C',staging,'.']);
 const archive=execFileSync('tar',['-tf',artifact],{encoding:'utf8'}).split(/\r?\n/).filter(p=>p&&!p.endsWith('/')).map(p=>p.replace(/^\.\//,''));
 if(archive.length!==files.length+1||archive.some(p=>p!=='REVIEW_MANIFEST.json'&&!eligible(p)))throw new Error('Archive verification failed');
 return{artifact,files:files.length,sha256:createHash('sha256').update(readFileSync(artifact)).digest('hex')};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)console.log(JSON.stringify(exportReview()));
