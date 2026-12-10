import {readFileSync} from 'node:fs';
import {resolve,dirname,extname} from 'node:path';
import {createRequire} from 'node:module';
import ts from 'typescript';
const native=createRequire(import.meta.url);
// Exercise the actual TypeScript modules with Node's test runner; keep a cache
// per fixture, and inject only external runtime bindings when needed.
export function typescriptLoader(stubs={}){const cache=new Map();return function load(path){
 path=resolve(path);if(path.endsWith('.json'))return JSON.parse(readFileSync(path,'utf8'));
 if(cache.has(path))return cache.get(path).exports;
 const module={exports:{}};cache.set(path,module);
 const code=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
 new Function('require','module','exports',code)(id=>Object.hasOwn(stubs,id)?stubs[id]:id.startsWith('.')?load(resolve(dirname(path),extname(id)?id:id+'.ts')):native(id),module,module.exports);
 return module.exports;
}}
