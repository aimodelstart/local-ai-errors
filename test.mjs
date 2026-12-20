import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
const db=JSON.parse(await readFile(new URL('errors.json',import.meta.url)));
const run=(...args)=>spawnSync(process.execPath,[new URL('cli.mjs',import.meta.url).pathname,...args],{encoding:'utf8'});
const q=new Set(['Ollama','Hugging Face Hub','ComfyUI','llama.cpp']);
test('schema, IDs, labels and immutable source refs',()=>{
 assert.equal(db.length,10);
 assert.equal(new Set(db.map(x=>x.id)).size,db.length);
 assert.equal(new Set(db.map(x=>x.signature)).size,db.length);
 for(const x of db){
  assert.match(x.id,/^(OLL|HF|COM|LLA)-[0-9]{2}$/);assert.ok(q.has(x.tool));
  for(const k of ['signature','observe','check','limits','source'])assert.ok(typeof x[k]==='string'&&x[k].trim()&&x[k].length<500);
  assert.ok(Array.isArray(x.match)&&x.match.length&&x.match.every(p=>typeof p==='string'&&p.length>1));
  assert.match(x.source,/^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[a-f0-9]{40}\/[^#]+#L\d+-L\d+$/);
 }
});
test('listed, exact lookup and redacted matching',()=>{
 const a=run('--list');assert.equal(a.status,0);assert.equal(a.stdout.trim().split('\n').length,10);
 assert.match(run('--lookup','LLA-01').stdout,/Check first/);
 const b=run('--match',"model 'SYNTHETIC_DO_NOT_ECHO' not found");assert.equal(b.status,0);assert.match(b.stdout,/OLL-01/);assert.doesNotMatch(b.stdout,/SYNTHETIC_DO_NOT_ECHO/);
 assert.match(run('--match','Value not in list').stdout,/COM-02/);
 const c=run('--match','RemoteEntryNotFoundError');assert.equal(c.status,0);assert.match(c.stdout,/HF-03/);
});
test('unknown, no policy broadening or arbitrary input execution',()=>{
 for(const x of ['connect refused','Node not found','never-execute: $(echo X)']){
  const r=run('--match',x);assert.equal(r.status,1);assert.equal(r.stdout,'');assert.doesNotMatch(r.stderr,/never-execute/);
 }
 assert.equal(run('--match','x'.repeat(513)).status,2);
 assert.equal(run('--match','IMPORT FAILED\nother').status,2);
});
test('one contextual project link and no tracking parameters',async()=>{
 const docs=await readFile(new URL('README.md',import.meta.url),'utf8');
 assert.equal((docs.match(/https:\/\/aimodelstart\.com\//g)||[]).length,1);
 assert.doesNotMatch(docs,/utm_/);
});
