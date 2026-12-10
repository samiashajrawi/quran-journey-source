import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {createRequire} from 'node:module';
import {DatabaseSync} from 'node:sqlite';
import ts from 'typescript';
const requireNative=createRequire(import.meta.url);
function loader(stubs={}){const cache=new Map();return function load(file){file=resolve(file);if(file.endsWith('.json'))return JSON.parse(readFileSync(file,'utf8'));if(cache.has(file))return cache.get(file).exports;const m={exports:{}};cache.set(file,m);const js=ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;new Function('require','module','exports',js)(id=>id.endsWith('/server')?stubs:id.startsWith('.')?load(resolve(dirname(file),id.endsWith('.json')?id:id+'.ts')):requireNative(id),m,m.exports);return m.exports}}
const load=loader(),games=load('lib/quran-games.ts'),store=load('lib/game-store.ts'),memorized=load('lib/memorized-games.ts'),day='2026-11-09';
function fixture(earned=50,stage2=true){const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE assignments(id TEXT PRIMARY KEY,student TEXT,status TEXT,payload TEXT)');sql.exec(readFileSync('drizzle/0004_empty_queen_noir.sql','utf8').replaceAll('--> statement-breakpoint',''));sql.prepare('INSERT INTO assignments VALUES(?,?,?,?)').run('award','s','approved',JSON.stringify({points:earned,passages:stage2?[{surah:2,from:1,to:96},{surah:112,from:1,to:4}]:[]}));const db={prepare(query){const statement=args=>({bind:(...next)=>statement(next),first:async()=>sql.prepare(query).get(...args),all:async()=>({results:sql.prepare(query).all(...args)}),run:async()=>({meta:{changes:Number(sql.prepare(query).run(...args).changes)}})});return statement([])}};const correct=id=>JSON.parse(sql.prepare('SELECT payload FROM game_sessions WHERE id=?').get(id).payload).questions.map(q=>q.answer);return {sql,db,correct,close:()=>sql.close()}}
const id=()=>crypto.randomUUID();
test('question sets have five valid choices and do not leak answer keys',()=>{for(const game of games.gameCatalogue.filter(g=>!['order','coloring'].includes(g.id))){const questions=memorized.makeMemorizedQuestions(game.id,'fixed',[{surah:2,from:1,to:15},{surah:103,from:1,to:3},{surah:112,from:1,to:4},{surah:113,from:1,to:5}]);assert.equal(questions.length,5);for(const q of questions){assert.ok(q.options.length>=2&&q.options.length<=4);assert.equal(new Set(q.options.map(o=>o.value)).size,q.options.length);assert.ok(q.options.some(o=>o.value===q.answer));if(q.audio)assert.match(q.audio,/^https:\/\/everyayah.com\/data\/Husary_64kbps\/\d{6}.mp3$/)}assert.ok(games.publicQuestions(questions).every(q=>q.answer===undefined));assert.equal(games.gradeRound(questions,questions.map(q=>q.answer)),5)}assert.throws(()=>games.gradeRound(memorized.makeMemorizedQuestions('letters','x',[]),[]))});
test('stages count unique approved ayahs only',()=>{const a={status:'approved',payload:{passages:[{surah:2,from:1,to:100}]}};assert.equal(games.learningSnapshot([a,a,{status:'submitted',payload:{passages:[{surah:3,from:1,to:50}]}}]).diamonds,100);assert.equal(games.learningSnapshot([a]).stage,2);assert.equal(games.learningSnapshot([]).stage,1)});
test('Letter Garden is always free and keeps the daily free ticket',async()=>{const f=fixture(0,true);try{const round=await store.startRound(f.db,'s','letters',id(),day);assert.equal(round.cost,0);let state=await store.gameState(f.db,'s',day);assert.equal(state.balance,0);assert.equal(state.dailyFree,true);await store.finishRound(f.db,'s',round.id,f.correct(round.id));assert.equal((await store.gameState(f.db,'s',day)).dailyFree,true)}finally{f.close()}});
test('one daily free round; paid starts charge exactly once and resumes are free',async()=>{const f=fixture();try{const free=await store.startRound(f.db,'s','surahs',id(),day);assert.equal(free.cost,0);await store.finishRound(f.db,'s',free.id,f.correct(free.id));const request=id(),paid=await store.startRound(f.db,'s','surahs',request,day);assert.equal(paid.cost,5);assert.equal((await store.startRound(f.db,'s','surahs',request,day)).id,paid.id);assert.equal((await store.startRound(f.db,'s','surahs',id(),day)).id,paid.id);assert.equal((await store.gameState(f.db,'s',day)).balance,45);assert.equal(f.sql.prepare('SELECT COUNT(*) AS n FROM game_sessions').get().n,2)}finally{f.close()}});
test('locked listening game cannot spend points',async()=>{const f=fixture(50,false);try{await assert.rejects(()=>store.startRound(f.db,'s','listen',id(),day));assert.equal((await store.gameState(f.db,'s',day)).spent,0)}finally{f.close()}});
test('concurrent requests cannot overspend the final five points',async()=>{const f=fixture(5);try{const free=await store.startRound(f.db,'s','surahs',id(),day);await store.finishRound(f.db,'s',free.id,f.correct(free.id));const results=await Promise.allSettled([store.startRound(f.db,'s','surahs',id(),day),store.startRound(f.db,'s','listen',id(),day)]);assert.equal(results.filter(r=>r.status==='fulfilled').length,1);const state=await store.gameState(f.db,'s',day);assert.equal(state.balance,0);assert.equal(state.spent,5)}finally{f.close()}});
test('free retries keep the best score and cannot award memorization points',async()=>{const f=fixture();try{const r=await store.startRound(f.db,'s','surahs',id(),day);const correct=f.correct(r.id);const bad=r.questions.map(q=>q.options.find(o=>o.value!==correct[Number(q.id)]).value);assert.equal((await store.finishRound(f.db,'s',r.id,bad)).score,0);assert.equal((await store.finishRound(f.db,'s',r.id,correct)).score,5);assert.equal((await store.finishRound(f.db,'s',r.id,bad)).score,5);const state=await store.gameState(f.db,'s',day);assert.equal(state.earned,50);assert.equal(state.spent,0);assert.equal(state.diamonds,100);assert.equal(state.best[0].score,5);assert.equal(f.sql.prepare('SELECT COUNT(*) AS n FROM assignments').get().n,1)}finally{f.close()}});
test('audio failure restores a free ticket or paid points exactly once',async()=>{const f=fixture();try{const free=await store.startRound(f.db,'s','listen',id(),day);await store.refundAudioRound(f.db,'s',free.id);assert.equal((await store.gameState(f.db,'s',day)).dailyFree,true);const free2=await store.startRound(f.db,'s','surahs',id(),day);await store.finishRound(f.db,'s',free2.id,f.correct(free2.id));const paid=await store.startRound(f.db,'s','listen',id(),day);assert.equal(paid.cost,5);await store.refundAudioRound(f.db,'s',paid.id);await store.refundAudioRound(f.db,'s',paid.id);assert.equal((await store.gameState(f.db,'s',day)).balance,50);await assert.rejects(()=>store.finishRound(f.db,'s',paid.id,f.correct(paid.id)));await assert.rejects(()=>store.refundAudioRound(f.db,'s',free2.id))}finally{f.close()}});
test('new day restores free play; removing memorization locks games without charging',async()=>{const f=fixture(5);try{const free=await store.startRound(f.db,'s','surahs',id(),day);await store.finishRound(f.db,'s',free.id,f.correct(free.id));const paid=await store.startRound(f.db,'s','surahs',id(),day);await store.finishRound(f.db,'s',paid.id,f.correct(paid.id));f.sql.prepare('DELETE FROM assignments').run();assert.equal((await store.gameState(f.db,'s',day)).balance,0);await assert.rejects(()=>store.startRound(f.db,'s','letters',id(),day));await assert.rejects(()=>store.startRound(f.db,'s','surahs',id(),'2026-11-10'));assert.equal((await store.gameState(f.db,'s','2026-11-10')).dailyFree,true)}finally{f.close()}});
test('other students cannot finish or refund this student’s session',async()=>{const f=fixture();try{const r=await store.startRound(f.db,'s','listen',id(),day);await assert.rejects(()=>store.finishRound(f.db,'other',r.id,f.correct(r.id)));await assert.rejects(()=>store.refundAudioRound(f.db,'other',r.id));assert.equal(f.sql.prepare('SELECT status FROM game_sessions WHERE id=?').get(r.id).status,'active')}finally{f.close()}});
test('game API blocks adult accounts and read-only previews from spending',async()=>{const f=fixture();try{for(const [role,preview] of [['parent',false],['teacher',false],['student',true]]){const route=loader({identity:async()=>({user:{id:'s',role},preview}),db:()=>f.db,json:(body,status=200)=>Response.json(body,{status})})('app/api/games/route.ts');const response=await route.POST(new Request('https://test/api/games',{method:'POST',body:JSON.stringify({action:'start',game:'surahs',id:id()})}));assert.equal(response.status,403)}assert.equal(f.sql.prepare('SELECT COUNT(*) AS n FROM game_sessions').get().n,0)}finally{f.close()}});
test('a stale free-ticket confirmation cannot silently spend points',async()=>{const f=fixture();try{const free=await store.startRound(f.db,'s','surahs',id(),day,0);await store.finishRound(f.db,'s',free.id,f.correct(free.id));await assert.rejects(()=>store.startRound(f.db,'s','listen',id(),day,0));assert.equal((await store.gameState(f.db,'s',day)).balance,50);const paid=await store.startRound(f.db,'s','listen',id(),day,5);assert.equal(paid.cost,5)}finally{f.close()}});

const puzzle=load('lib/ayah-puzzle.ts');
test('Quran index preserves every source ayah verbatim and correct chapter counts',()=>{
 const data=JSON.parse(readFileSync('lib/data/quran-uthmani.json','utf8')),chapters=load('lib/surahs.ts').surahs;
 const lines=readFileSync('lib/data/quran-uthmani.txt','utf8').split('\n').filter(line=>/^\d+\|/.test(line));assert.equal(lines.length,6236);
 for(const line of lines){const [s,a,...text]=line.split('|');assert.equal(data.surahs[s][Number(a)-1],text.join('|'))}
 for(const s of chapters)assert.equal(data.surahs[s.id].length,s.count);
 assert.match(data.notice,/Copyright/);
});
test('puzzles use whole short surahs or only 5–6 consecutive approved ayahs',()=>{
 assert.throws(()=>puzzle.makeAyahPuzzle('x',[]));assert.throws(()=>puzzle.makeAyahPuzzle('x',[{surah:2,from:10,to:13}]));
 for(let i=0;i<40;i++){
 const [q]=puzzle.makeAyahPuzzle(String(i),[{surah:2,from:10,to:19}]);assert.ok(q.from>=10&&q.to<=19);assert.ok([5,6].includes(q.options.length));assert.equal(q.answer.split('|').length,q.options.length);assert.notEqual(q.options.map(o=>o.value).join('|'),q.answer);assert.equal(games.gradeRound([q],[q.answer]),1);assert.equal(games.gradeRound([q],[q.options.map(o=>o.value).join('|')]),0);
 const pub=games.publicQuestions([q])[0];assert.equal(pub.answer,undefined);assert.ok(pub.options.every(o=>/^[A-F]$/.test(o.value)));assert.throws(()=>games.gradeRound([q],[q.options.map(()=>q.options[0].value).join('|')]));
 }
 for(const surah of [1,103,108,112,113,114]){const count=load('lib/surahs.ts').surahs[surah-1].count,[q]=puzzle.makeAyahPuzzle('whole',[{surah,from:1,to:count}]);assert.equal(q.from,1);assert.equal(q.to,count)}
 assert.equal(games.orderRanges([{surah:2,from:1,to:3},{surah:2,from:5,to:7}]).length,0);
});
test('approved history gates puzzles and no eligible passage cannot charge coins',async()=>{
 const f=fixture(50,false);try{
 f.sql.prepare('INSERT INTO assignments VALUES(?,?,?,?)').run('pending','s','submitted',JSON.stringify({passages:[{surah:112,from:1,to:4}]}));
 await assert.rejects(()=>store.startRound(f.db,'s','order',id(),day));assert.equal((await store.gameState(f.db,'s',day)).spent,0);assert.equal((await store.gameState(f.db,'s',day)).dailyFree,true);
 f.sql.prepare("UPDATE assignments SET status='approved' WHERE id='pending'").run();
 const r=await store.startRound(f.db,'s','order',id(),day);assert.equal(r.questions.length,1);assert.equal(r.questions[0].surah,112);assert.equal(r.cost,0);assert.equal(r.questions[0].answer,undefined);
 const done=await store.finishRound(f.db,'s',r.id,f.correct(r.id));assert.equal(done.score,1);assert.equal(done.answerKey.length,1);assert.equal((await store.gameState(f.db,'s',day)).diamonds,4);
 }finally{f.close()}
});
test('journey uses 50 diamonds first, then 100 per stage and caps at the full Quran',()=>{
 const {journeyProgress}=load('lib/journey.ts');
 for(const [diamonds,stage,start,target] of [[0,1,0,50],[49,1,0,50],[50,2,50,150],[149,2,50,150],[150,3,150,250],[6149,62,6050,6150],[6150,63,6150,6236],[6236,63,6150,6236],[7000,63,6150,6236]]){
  const p=journeyProgress(diamonds);assert.equal(p.stage,stage);assert.equal(p.stageStart,start);assert.equal(p.stageTarget,target);assert.equal(p.stageCount,63);assert.equal(p.journeyComplete,diamonds>=6236);
 }
 const assignments=n=>[{status:'approved',payload:{passages:[{surah:2,from:1,to:n}]}}];
 assert.equal(games.learningSnapshot(assignments(49)).stage,1);
 assert.equal(games.learningSnapshot(assignments(50)).stage,2);
 assert.equal(games.learningSnapshot(assignments(149)).stage,2);
 assert.equal(games.learningSnapshot(assignments(150)).stage,3);
});
test('every game uses only approved material, including distractors and audio',()=>{
 const data=JSON.parse(readFileSync('lib/data/quran-uthmani.json','utf8')).surahs;
 const refs=[{surah:2,from:10,to:20},{surah:112,from:1,to:4},{surah:113,from:1,to:5}],text=new Set(refs.flatMap(p=>data[p.surah].slice(p.from-1,p.to))),names=new Set(refs.map(p=>p.surah));
 const approved=(s,a)=>refs.some(p=>p.surah===s&&a>=p.from&&a<=p.to);
 for(const game of memorized.memorizedGameIds)for(let seed=0;seed<8;seed++){
  const qs=memorized.makeMemorizedQuestions(game,String(seed),refs);assert.equal(qs.length,5);assert.equal(games.gradeRound(qs,qs.map(q=>q.answer)),5);
  for(const q of qs){const correct=q.options.find(o=>o.value===q.answer);assert.ok(correct);assert.equal(new Set(q.options.map(o=>o.ar)).size,q.options.length);
   if(q.audio){const [_,s,a]=q.audio.match(/(\d{3})(\d{3})\.mp3$/);assert.ok(approved(Number(s),Number(a)));if(game==='next'){assert.ok(approved(Number(s),Number(a)+1));assert.equal(correct.ar,data[Number(s)][Number(a)])}}
   if(['missing','next'].includes(game))for(const o of q.options)assert.ok(text.has(o.ar));
   if(game==='missing'){assert.ok(text.has(q.before));assert.ok(text.has(q.after));assert.equal(q.before,data[q.surah][q.from-1]);assert.equal(correct.ar,data[q.surah][q.from]);assert.equal(q.after,data[q.surah][q.to-1])}
   if(game==='connections'){assert.ok(text.has(q.word+' '+correct.ar));for(const o of q.options)assert.ok([...text].some(t=>t.endsWith(o.ar)))}
   if(game==='detective'||game==='listen')for(const o of q.options)assert.ok([...names].some(n=>load('lib/surahs.ts').surahs[n-1].ar===o.ar));
   if(game==='surahs')for(const o of q.options)assert.ok(names.has(Number(o.ar)));
   if(game==='letters')assert.ok([...text].some(t=>t.split(' ').includes(q.word)));
   const pub=games.publicQuestions([q])[0];assert.equal(pub.answer,undefined);if(['detective','listen'].includes(game)){assert.equal(pub.surah,undefined);assert.equal(pub.from,undefined)}
  }
 }
});
test('games gate insufficient or nonconsecutive material without inventing fallback content',()=>{
 const availability=memorized.memorizedGameAvailability([]);assert.ok(Object.values(availability).every(v=>v===false));
 for(const g of memorized.memorizedGameIds)assert.throws(()=>memorized.makeMemorizedQuestions(g,'none',[]));
 const gaps=[{surah:2,from:10,to:10},{surah:2,from:12,to:12}];assert.equal(memorized.memorizedGameAvailability(gaps).next,false);assert.equal(memorized.memorizedGameAvailability(gaps).missing,false);
 assert.equal(memorized.memorizedGameAvailability([{surah:112,from:1,to:4}]).detective,false);
 const repeated=[{surah:2,from:1,to:1},{surah:3,from:1,to:1}];assert.equal(memorized.memorizedGameAvailability(repeated).detective,false);
});
test('two games unlock at 150 and two at 250 diamonds; server rejects early starts without spending',async()=>{
 assert.deepEqual(games.gameCatalogue.filter(g=>g.stage===3).map(g=>g.id),['missing','next']);assert.deepEqual(games.gameCatalogue.filter(g=>g.stage===4).map(g=>g.id),['detective','connections']);
 const f=fixture();try{
  for(const g of ['missing','next','detective','connections'])await assert.rejects(()=>store.startRound(f.db,'s',g,id(),day));
  assert.equal((await store.gameState(f.db,'s',day)).spent,0);
  for(const [diamonds,unlocked] of [[150,['missing','next']],[250,['detective','connections']]]){
   f.sql.prepare("UPDATE assignments SET payload=? WHERE id='award'").run(JSON.stringify({points:50,passages:[{surah:2,from:1,to:diamonds-4},{surah:112,from:1,to:4}]}));
   for(const g of unlocked){const round=await store.startRound(f.db,'s',g,id(),day);assert.equal(round.questions.length,5);assert.equal((await store.finishRound(f.db,'s',round.id,f.correct(round.id))).score,5)}
  }
  assert.equal((await store.gameState(f.db,'s',day)).earned,50);assert.equal((await store.gameState(f.db,'s',day)).diamonds,250);
 }finally{f.close()}
});
test('next-ayah audio failure refunds coins and legacy unfinished content restores its ticket',async()=>{
 const f=fixture();try{
  f.sql.prepare("UPDATE assignments SET payload=? WHERE id='award'").run(JSON.stringify({points:50,passages:[{surah:2,from:1,to:150}]}));
  const r=await store.startRound(f.db,'s','next',id(),day);await store.refundAudioRound(f.db,'s',r.id);assert.equal((await store.gameState(f.db,'s',day)).dailyFree,true);
  const legacy=await store.startRound(f.db,'s','letters',id(),day);const payload=JSON.parse(f.sql.prepare('SELECT payload FROM game_sessions WHERE id=?').get(legacy.id).payload);delete payload.contentVersion;
  f.sql.prepare('UPDATE game_sessions SET payload=?,cost=5,free_day=? WHERE id=?').run(JSON.stringify(payload),day,legacy.id);
  const state=await store.gameState(f.db,'s',day);assert.equal(state.dailyFree,true);assert.equal(state.balance,50);assert.equal(state.sessions.length,0);assert.equal(f.sql.prepare('SELECT status FROM game_sessions WHERE id=?').get(legacy.id).status,'refunded');
 }finally{f.close()}
});


test('coloring tickets resume free and save artwork without changing credit',async()=>{
 const f=fixture();try{
  const round=await store.startRound(f.db,'s','coloring',id(),day,5,'garden');
  assert.equal(round.coloring.surah,2);assert.deepEqual(round.questions,[]);
  const work={scene:'garden',surah:112,paintings:{garden:{sky:'#5aade6',sun:'#ffd45b'}}};
  const saved=await store.saveColoring(f.db,'s',round.id,work);assert.deepEqual(saved.coloring,work);
  const resumed=await store.startRound(f.db,'s','coloring',id(),'2026-11-10',0);assert.equal(resumed.id,round.id);assert.deepEqual(resumed.coloring,work);
  await assert.rejects(()=>store.saveColoring(f.db,'other',round.id,work));
  await assert.rejects(()=>store.saveColoring(f.db,'s',round.id,{...work,surah:1}));
  await assert.rejects(()=>store.saveColoring(f.db,'s',round.id,{...work,paintings:{garden:{sky:'url(https://evil)'}}}));
  await assert.rejects(()=>store.finishRound(f.db,'s',round.id,[]));
  const state=await store.gameState(f.db,'s',day);assert.equal(state.earned,50);assert.equal(state.diamonds,100);assert.equal(state.spent,5);assert.equal(state.dailyFree,true);assert.equal(state.best.length,0);
 }finally{f.close()}
});
test('coloring uses the existing wallet, stage gate and preview restrictions',async()=>{
 const f=fixture();try{
  const free=await store.startRound(f.db,'s','surahs',id(),day,0);await store.finishRound(f.db,'s',free.id,f.correct(free.id));
  await assert.rejects(()=>store.startRound(f.db,'s','coloring',id(),day,0));
  const paid=await store.startRound(f.db,'s','coloring',id(),day,5);assert.equal(paid.cost,5);
  await store.startRound(f.db,'s','coloring',id(),day,0);assert.equal((await store.gameState(f.db,'s',day)).spent,5);
  const route=loader({identity:async()=>({user:{id:'s',role:'student'},preview:true}),db:()=>f.db,json:(body,status=200)=>Response.json(body,{status})})('app/api/games/route.ts');
  assert.equal((await route.POST(new Request('https://test/api/games',{method:'POST',body:JSON.stringify({action:'saveColoring',id:paid.id,coloring:{}})}))).status,403);
 }finally{f.close()}
 const locked=fixture(50,false);try{await assert.rejects(()=>store.startRound(locked.db,'s','coloring',id(),day,5));assert.equal((await store.gameState(locked.db,'s',day)).spent,0)}finally{locked.close()}
});

test('each new coloring artwork costs 5 coins, continuing is free and restart charges again',async()=>{
 const f=fixture();try{
  const r=await store.startRound(f.db,'s','coloring',id(),day,5,'garden');assert.equal(r.cost,5);
  let saved=await store.saveColoring(f.db,'s',r.id,{scene:'garden',surah:2,paintings:{garden:{sky:'#123abc'}}});assert.equal(saved.coloring.paintings.garden.sky,'#123abc');
  await assert.rejects(()=>store.saveColoring(f.db,'s',r.id,{scene:'garden',surah:2,paintings:{garden:{}}}));
  await assert.rejects(()=>store.saveColoring(f.db,'s',r.id,{scene:'sky',surah:2,paintings:{}}));
  const purchase=id();let next=await store.unlockColoring(f.db,'s',r.id,'sky',5,false,purchase);assert.equal(next.cost,10);assert.ok(next.unlocked.includes('sky'));
  next=await store.unlockColoring(f.db,'s',r.id,'sky',5,false,purchase);assert.equal(next.cost,10);
  next=await store.unlockColoring(f.db,'s',r.id,'garden',5,false,id());assert.equal(next.cost,10);
  const reset=id();next=await store.unlockColoring(f.db,'s',r.id,'garden',5,true,reset);assert.equal(next.cost,15);assert.deepEqual(next.coloring.paintings.garden,{});
  assert.equal((await store.unlockColoring(f.db,'s',r.id,'garden',5,true,reset)).cost,15);
  const state=await store.gameState(f.db,'s',day);assert.equal(state.balance,35);assert.equal(state.diamonds,100);assert.equal(state.earned,50);assert.equal(state.dailyFree,true);
 }finally{f.close()}
});
test('coloring cannot unlock or restart without funds, ownership and explicit five-coin consent',async()=>{
 const f=fixture(5);try{
  const r=await store.startRound(f.db,'s','coloring',id(),day,5);assert.equal(r.cost,5);
  await assert.rejects(()=>store.unlockColoring(f.db,'s',r.id,'sky',0,false,id()));
  await assert.rejects(()=>store.unlockColoring(f.db,'s',r.id,'sky',5,false,id()));
  await assert.rejects(()=>store.unlockColoring(f.db,'s',r.id,'bird-garden',5,true,id()));
  await assert.rejects(()=>store.unlockColoring(f.db,'other',r.id,'sky',5,false,id()));
  assert.equal((await store.gameState(f.db,'s',day)).spent,5);
 }finally{f.close()}
});

test('concurrent artwork purchases cannot spend the same final five coins',async()=>{
 const f=fixture(10);try{
  const r=await store.startRound(f.db,'s','coloring',id(),day,5,'garden');
  const outcomes=await Promise.allSettled([store.unlockColoring(f.db,'s',r.id,'sky',5,false,id()),store.unlockColoring(f.db,'s',r.id,'coral-reef',5,false,id())]);
  assert.equal(outcomes.filter(o=>o.status==='fulfilled').length,1);assert.equal((await store.gameState(f.db,'s',day)).balance,0);assert.equal((await store.gameState(f.db,'s',day)).spent,10);
 }finally{f.close()}
});
test('existing studio artwork survives the new per-artwork pricing',async()=>{
 const f=fixture();try{
  const r=await store.startRound(f.db,'s','coloring',id(),day,5,'garden');
  const old=JSON.parse(f.sql.prepare('SELECT payload FROM game_sessions WHERE id=?').get(r.id).payload);delete old.unlocked;
  old.coloring.paintings={garden:{sky:'#5aade6'},sky:{moon:'#ffd45b'}};
  f.sql.prepare('UPDATE game_sessions SET payload=? WHERE id=?').run(JSON.stringify(old),r.id);
  const resumed=await store.startRound(f.db,'s','coloring',id(),day,0);assert.deepEqual(new Set(resumed.unlocked),new Set(['garden','sky']));assert.equal(resumed.coloring.paintings.garden.sky,'#5aade6');assert.equal(resumed.cost,5);
 }finally{f.close()}
});
