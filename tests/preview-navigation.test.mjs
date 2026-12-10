import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import {typescriptLoader} from './helpers/load-ts.mjs';
function fixture(){
 const sql=new DatabaseSync(':memory:');
 for(const file of readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+file,'utf8'));
 const db={prepare(query){const statement=(args=[])=>({bind:(...values)=>statement(values),first:async()=>sql.prepare(query).get(...args),all:async()=>({results:sql.prepare(query).all(...args)}),run:async()=>({meta:{changes:Number(sql.prepare(query).run(...args).changes)}})});return statement()}};
 let adult={userId:'parent',email:'parent@example.test',displayName:'Parent'};
 const load=typescriptLoader({'cloudflare:workers':{env:{DB:db}},'../app/chatgpt-auth':{getChatGPTUser:async()=>adult}});
 const server=load('lib/server.ts'),data=load('app/api/data/route.ts'),account=load('app/api/account/route.ts'),games=load('app/api/games/route.ts');
 for(const [id,role,guardian,mode] of [['parent','parent',null,'path'],['child-a','student','parent','path'],['child-b','student','parent','quest'],['other-child','student','other-parent','table'],['other-parent','parent',null,'path'],['teacher','teacher',null,'path']])sql.prepare('INSERT INTO people(id,role,name,code,guardian,meta) VALUES(?,?,?,?,?,?)').run(id,role,id,id,guardian,JSON.stringify({viewMode:mode,verified:true}));
 for(const student of ['child-a','child-b','other-child'])sql.prepare('INSERT INTO assignments(id,student,author,status,level,due,payload) VALUES(?,?,?,?,?,?,?)').run('task-'+student,student,'parent','assigned','learning','2026-11-11',JSON.stringify({title:student,passages:[{surah:1,from:1,to:7}],attempts:[],feedback:[]}));
 const req=(headers={},body)=>new Request('https://test/api/data',{method:body?'POST':'GET',headers:{...headers,...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 return {sql,server,data,account,games,req,as:value=>adult=value,close:()=>sql.close()};
}
test('selected child opens without preview cookies; each request scopes work and view mode to that child',async()=>{
 const f=fixture();try{
  const response=await f.account.POST(f.req({}, {action:'preview',student:'child-b'}));assert.equal(response.status,200);
  // Simulate an embedded browser that discards Set-Cookie: only the signed-in
  // parent identity and the non-secret selected-child header reach the next request.
  for(const [child,mode] of [['child-b','quest'],['child-a','path']]){
   const r=await f.data.GET(f.req({'X-QJ-Preview-Student':child}));assert.equal(r.status,200);const d=await r.json();
   assert.equal(d.user.id,child);assert.equal(d.user.role,'student');assert.equal(d.user.meta.viewMode,mode);assert.equal(d.preview,true);
   assert.deepEqual(d.students.map(s=>s.id),[child]);assert.deepEqual(d.assignments.map(a=>a.student),[child]);assert.equal(d.admin,false);
  }
 }finally{f.close()}
});
test('preview selection remains read-only for submissions and coin spending',async()=>{
 const f=fixture();try{
  const headers={'X-QJ-Preview-Student':'child-b'};
  assert.equal((await f.data.POST(f.req(headers,{action:'submit',id:'task-child-b',text:'Forbidden'}))).status,403);
  assert.equal((await f.games.POST(f.req(headers,{action:'start',game:'coloring',id:crypto.randomUUID(),maxCost:5}))).status,403);
  assert.equal(f.sql.prepare('SELECT COUNT(*) AS n FROM game_sessions').get().n,0);
  assert.equal(f.sql.prepare("SELECT status FROM assignments WHERE id='task-child-b'").get().status,'assigned');
 }finally{f.close()}
});
test('the child header never authorizes an unrelated parent, teacher or anonymous visitor',async()=>{
 const f=fixture();try{
  for(const [adult,child] of [[{userId:'parent',email:'parent@example.test'},'other-child'],[{userId:'teacher',email:'teacher@example.test'},'child-a'],[null,'child-a']]){
   f.as(adult);const d=await (await f.data.GET(f.req({'X-QJ-Preview-Student':child}))).json();assert.equal(d.user,null);assert.equal(d.assignments,undefined);
   assert.equal((await f.data.POST(f.req({'X-QJ-Preview-Student':child},{action:'submit',id:'task-child-a',text:'No'}))).status,403);
  }
 }finally{f.close()}
});
test('explicit return to parent ignores legacy preview cookies; ordinary cookie previews remain compatible',async()=>{
 const f=fixture();try{
  const response=await f.account.POST(f.req({}, {action:'preview',student:'child-a'}));
  const cookie=response.headers.getSetCookie().find(c=>c.startsWith('qj_preview=')).split(';')[0];
  let d=await (await f.data.GET(f.req({cookie}))).json();assert.equal(d.user.id,'child-a');assert.equal(d.preview,true);
  d=await (await f.data.GET(f.req({cookie,'X-QJ-Preview-Student':'child-b'}))).json();assert.equal(d.user.id,'child-b');
  d=await (await f.data.GET(f.req({cookie,'X-QJ-Preview-Student':''}))).json();assert.equal(d.user.id,'parent');assert.equal(d.preview,false);
 }finally{f.close()}
});
