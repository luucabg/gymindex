import {execFileSync} from 'node:child_process';
const git=(args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:20*1024*1024});
const files=git(['diff','--cached','--name-only','--diff-filter=ACMR','-z']).split('\0').filter(Boolean);
const forbidden=/(^|\/)(\.local|\.local-data|node_modules|\.next|test-results|playwright-report|uploads|backups)(\/|$)|\.local\.(md|json)$|\.(pem|key|p12|pfx|dump|backup|sqlite3?|db|zip|7z)$/i;
const patterns=[['private key',/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],['Stripe key',/\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}/],['Supabase secret',/\bsb_secret_[A-Za-z0-9_-]{20,}/],['Stripe webhook',/\bwhsec_(?!synthetic_)[A-Za-z0-9_]{20,}/],['Resend key',/\bre_[A-Za-z0-9_]{20,}/],['AWS key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],['GitHub token',/\b(?:ghp_|github_pat_)[A-Za-z0-9_]{20,}/],['JWT',/\beyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/],['URL password',/postgres(?:ql)?:\/\/[^\s:@]+:[^\s@]{4,}@/]];
const findings=[];
patterns.push(['Square credential',/\b(?:sq0csp-|sq0atp-|EAAA)[A-Za-z0-9_-]{20,}/],['payer capability',/https?:\/\/[^\s"']+\/pay(?:er)?[^\s"']*#[a-f0-9]{64}/]);
for(const file of files){
 if(forbidden.test(file)||(/(^|\/)\.env(?:\.|$)/.test(file)&&!file.endsWith('.example')))findings.push(`${file}: excluded path`);
 if(!/\.(?:ts|tsx|js|mjs|json|md|txt|sql|toml|ya?ml|example|css|html)$/.test(file))continue;
 const content=git(['show',`:${file}`]);
 for(const [name,pattern] of patterns)if(pattern.test(content))findings.push(`${file}: possible ${name}`);
 if(content.includes('\uFFFD'))findings.push(`${file}: invalid text replacement character`);
}
if(findings.length){console.error(findings.join('\n'));process.exitCode=1;}else console.log(`Reviewed ${files.length} staged paths. No excluded files or recognized credential patterns.`);
