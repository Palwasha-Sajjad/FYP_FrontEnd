// IntelSOC StackBlitz source synchronizer. No native Git or credentials required.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const repo='Palwasha-Sajjad/FYP_FrontEnd',root=process.cwd(),stateFile=path.join(root,'.intelsoc-sync-state.json');
const raw='https://raw.githubusercontent.com/'+repo+'/main/';
const allowed=p=>/^(src\/|public\/|scripts\/)/.test(p)||['package.json','package-lock.json','index.html','vite.config.js','postcss.config.cjs','tailwind.config.cjs','eslint.config.js','README.md'].includes(p);
const valid=p=>allowed(p)&&!p.split('/').some(x=>!x||x==='.'||x==='..'||x.startsWith('.'))&&!p.includes('\\');
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
async function get(url,json=true){const r=await fetch(url,{headers:{Accept:json?'application/vnd.github+json':'application/octet-stream'},signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error('GitHub request failed: '+r.status+' '+url);return json?r.json():Buffer.from(await r.arrayBuffer())}
function validateMap(m){if(!m||typeof m!=='object'||Array.isArray(m)||!Object.keys(m).length||Object.entries(m).some(([p,v])=>!valid(p)||!(/^[a-f0-9]{40}$/).test(v)))throw Error('Invalid sync manifest');return m}
async function manifest(){const m=await get(raw+'sync-manifest.json');if(m.version!==1||typeof m.revision!=='string')throw Error('Unsupported sync manifest');validateMap(m.files);validateMap(m.baseline);return m}
async function local(p){try{const st=await fs.lstat(path.join(root,p));if(!st.isFile()||st.isSymbolicLink())throw Error('Not a regular file: '+p);return await fs.readFile(path.join(root,p))}catch(e){if(e.code==='ENOENT')return null;throw e}}
async function safeParents(p){let base=root;for(const part of p.split('/').slice(0,-1)){base=path.join(base,part);try{const st=await fs.lstat(base);if(!st.isDirectory()||st.isSymbolicLink())throw Error('Unsafe parent: '+base)}catch(e){if(e.code!=='ENOENT')throw e;await fs.mkdir(base)}}}
async function main(){
 if(JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8')).name!=='intelsoc-frontend')throw Error('Run from IntelSOC project root.');
 const m=await manifest(),latest=m.revision,target=m.files;
 let old;
 try{old=JSON.parse(await fs.readFile(stateFile,'utf8')).files;if(!old||typeof old!=='object'||Array.isArray(old))throw Error('Invalid sync state')}catch(e){if(e.code!=='ENOENT')throw e;old=m.baseline}
 const changes=[],conflicts=[];
 for(const p of new Set([...Object.keys(target),...Object.keys(old)])){
  if(!valid(p))continue;
  const b=await local(p),current=b===null?null:hash(b),wanted=target[p]||null,previous=old[p]||null;
  if(current===wanted)continue;
  // Never overwrite an edited file or delete a locally modified file.
  if(current!==previous&&current!==null&&!(m.accepted?.[p]||[]).includes(current)){conflicts.push(p);continue}
  if(current===null&&previous&&wanted===previous){conflicts.push(p+' (locally removed)');continue}
  if(wanted!==null)changes.push({p,wanted});else if(current!==null)changes.push({p,wanted:null});
 }
 if(conflicts.length)throw Error('Local changes detected; nothing updated. Preserve or revert these files first:\n'+conflicts.join('\n'));
 if(process.argv.includes('--check')){console.log('Latest commit '+latest.slice(0,7)+'; '+changes.length+' files to update.');for(const c of changes)console.log(c.p);return}
 // Download and verify all new bytes before making any changes.
 for(const c of changes){if(c.wanted){c.bytes=await get(raw+c.p.split('/').map(encodeURIComponent).join('/'),false);if(hash(c.bytes)!==c.wanted)throw Error('Hash mismatch: '+c.p)}}
 for(const c of changes){await safeParents(c.p);if(c.wanted){await fs.writeFile(path.join(root,c.p),c.bytes)}else await fs.unlink(path.join(root,c.p));console.log((c.wanted?'Updated ':'Removed ')+c.p)}
 await fs.writeFile(stateFile,JSON.stringify({commit:latest,files:target},null,2)+'\n');
 console.log('Synced '+latest.slice(0,7)+' — '+changes.length+' changed files.');
 if(changes.some(c=>['package.json','package-lock.json'].includes(c.p)))console.log('Package metadata changed. Run npm install if dependencies changed.');
 console.log('Vite normally refreshes source changes automatically; restart only if needed.');
}
main().catch(e=>{console.error('Sync stopped: '+e.message);process.exitCode=1});
