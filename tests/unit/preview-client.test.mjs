import {test} from 'node:test';
import assert from 'node:assert/strict';
import {typescriptLoader} from '../helpers/load-ts.mjs';
test('preview fetch sends the exact selected child per tab, forces fresh data and clears on return',async()=>{
 const originalFetch=globalThis.fetch,storageDescriptor=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage'),values=new Map(),calls=[];
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}});
 globalThis.fetch=async(input,init)=>{calls.push({input,init});return Response.json({ok:true})};
 try{
  const client=typescriptLoader()('lib/preview-client.ts');client.setPreviewStudent('child-b');await client.apiFetch('/api/data');
  assert.equal(calls.at(-1).init.headers.get('X-QJ-Preview-Student'),'child-b');assert.equal(calls.at(-1).init.cache,'no-store');
  assert.equal(typescriptLoader()('lib/preview-client.ts').getPreviewStudent(),'child-b');
  await client.apiFetch('/api/games',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(calls.at(-1).init.headers.get('Content-Type'),'application/json');assert.equal(calls.at(-1).init.headers.get('X-QJ-Preview-Student'),'child-b');
  const init={method:'POST',body:'{}'};await client.apiFetch('/api/account',init);assert.equal(calls.at(-1).init,init);
  await client.apiFetch('https://example.test/api/data',init);assert.equal(calls.at(-1).init,init);
  client.setPreviewStudent(null);await client.apiFetch('/api/data');assert.equal(calls.at(-1).init.headers.get('X-QJ-Preview-Student'),'');assert.equal(values.size,0);
 }finally{globalThis.fetch=originalFetch;if(storageDescriptor)Object.defineProperty(globalThis,'sessionStorage',storageDescriptor);else delete globalThis.sessionStorage}
});
test('preview still works within the page if session storage is unavailable',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,get(){throw Error('Storage disabled')}});
 try{const client=typescriptLoader()('lib/preview-client.ts');client.setPreviewStudent('child-a');assert.equal(client.getPreviewStudent(),'child-a');client.setPreviewStudent(null);assert.equal(client.getPreviewStudent(),null)}finally{if(descriptor)Object.defineProperty(globalThis,'sessionStorage',descriptor);else delete globalThis.sessionStorage}
});
