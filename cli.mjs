#!/usr/bin/env node
import {readFile} from 'node:fs/promises';
const db=JSON.parse(await readFile(new URL('errors.json',import.meta.url),'utf8'));
const args=process.argv.slice(2);
if(args.length===1&&args[0]==='--list'){
 console.log(db.map(({id,tool,signature})=>id+'  '+tool+'  '+signature).join('\n'));
}else if(args.length===2&&args[0]==='--lookup'&&args[1].length<=16){
 const row=db.find(r=>r.id===args[1]);
 if(row) show([row]); else {console.error('Unknown entry ID. Use --list.');process.exitCode=1;}
}else if(args.length===2&&args[0]==='--match'&&args[1].length<=512&&!/[\x00-\x1f\x7f]/.test(args[1])){
 const s=args[1].toLowerCase();
 const hits=db.filter(({match})=>{let pos=0;for(const part of match){const i=s.indexOf(part.toLowerCase(),pos);if(i<0)return false;pos=i+part.length;}return true;});
 if(hits.length)show(hits);else {console.error('No heuristic match. Use --list, or compare with the official tool logs.');process.exitCode=1;}
}else{
 console.error('Usage: node cli.mjs --list | --lookup ID | --match "one short redacted line"');
 console.error('Do not pass credentials or confidential text in shell arguments.');
 process.exitCode=2;
}
function show(rows){
 for(const r of rows) console.log([r.id+' '+r.tool,r.signature,'Check first: '+r.observe,'Safe next step: '+r.check,'Boundary: '+r.limits,'Source: '+r.source].join('\n')+'\n');
}
