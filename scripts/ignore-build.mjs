import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

// Only documentation can skip a new artifact. Compare with the last successful
// deployment, so a failed code build followed by docs cannot hide pending code.
/** @param {string|undefined} previous @param {(args:string[])=>{status:number|null,stdout:string}} [run] */
export function canSkipBuild(previous,run=(args)=>spawnSync('git',args,{encoding:'utf8'})){
 if(!/^[a-f0-9]{40}$/.test(previous||''))return false;
 const result=run(['diff','--name-only','--no-renames','-z',previous,'HEAD','--']);
 if(result.status!==0||typeof result.stdout!=='string')return false;
 const paths=result.stdout.split('\0').filter(Boolean);
 // An explicit redeploy of the same commit may update runtime configuration.
 return paths.length>0&&paths.every(path=>path==='README.md'||/^docs\/[^\0]+\.md$/.test(path));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const skip=canSkipBuild(process.env.VERCEL_GIT_PREVIOUS_SHA);
 console.log(skip?'Only documentation changed since the last successful deployment; existing artifact retained.':'Application or verification changes require the complete release gate.');
 process.exitCode=skip?0:1;
}
