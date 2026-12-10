import {validateColoring,coloringScenes} from './coloring';
import {makeMemorizedQuestions,memorizedGameAvailability} from './memorized-games';
import {makeAyahPuzzle} from './ayah-puzzle';
import {gameCatalogue,learningSnapshot,publicQuestions,gradeRound} from './quran-games';
async function refreshPracticeContent(database:any,student:string){
 // Restore tickets for unfinished rounds made before every game used approved memorization.
 await database.prepare("UPDATE game_sessions SET status='refunded',free_day=NULL WHERE student=? AND status='active' AND COALESCE(json_extract(payload,'$.contentVersion'),0)<2").bind(student).run();
}
const earnedSql="COALESCE((SELECT SUM(CAST(json_extract(payload,'$.points') AS INTEGER)) FROM assignments WHERE student=? AND status='approved'),0)";
const spentSql="COALESCE((SELECT SUM(cost) FROM game_sessions WHERE student=? AND status!='refunded'),0)";
export async function gameState(database:any,student:string,day:string){
 await refreshPracticeContent(database,student);
 const assignments=(await database.prepare("SELECT status,json_extract(payload,'$.passages') AS passages FROM assignments WHERE student=? AND status='approved'").bind(student).all()).results.map((a:any)=>({...a,payload:{passages:JSON.parse(a.passages||'[]')}}));
 const totals=await database.prepare(`SELECT ${earnedSql} AS earned,${spentSql} AS spent,EXISTS(SELECT 1 FROM game_sessions WHERE student=? AND free_day=?) AS usedFree`).bind(student,student,student,day).first();
 const sessions=(await database.prepare("SELECT * FROM game_sessions WHERE student=? AND status='active' ORDER BY started DESC").bind(student).all()).results;
 const best=(await database.prepare("SELECT game,MAX(CAST(json_extract(payload,'$.score') AS INTEGER)) AS score FROM game_sessions WHERE student=? AND status='completed' GROUP BY game").bind(student).all()).results;
 const snapshot=learningSnapshot(assignments);return {best,...snapshot,available:{...memorizedGameAvailability(snapshot.passages),coloring:snapshot.known.length>0},earned:totals.earned,spent:totals.spent,balance:Math.max(0,totals.earned-totals.spent),dailyFree:!totals.usedFree,sessions:sessions.map(publicSession)};
}
export function publicSession(s:any){const p=JSON.parse(s.payload);return {id:s.id,game:s.game,status:s.status,cost:s.cost,started:s.started,coloring:p.coloring,unlocked:coloringUnlocks(p),questions:publicQuestions(p.questions),score:p.score,answers:p.answers,answerKey:s.status==='completed'?p.questions.map((q:any)=>q.answer):undefined}}
export async function startRound(database:any,student:string,gameId:string,id:string,day:string,maxCost?:number,artwork='bird-garden'){
 await refreshPracticeContent(database,student);
 const game=gameCatalogue.find(g=>g.id===gameId);if(!game)throw Error('Unknown game');
 const approvedCost=maxCost??game.cost;if(!Number.isInteger(approvedCost)||approvedCost<0||approvedCost>game.cost)throw Error('Invalid ticket price');
 const existing=await database.prepare('SELECT * FROM game_sessions WHERE id=? AND student=?').bind(id,student).first();
 if(existing){if(existing.game!==gameId)throw Error('Choose a new session');return publicSession(existing)}
 const active=await database.prepare("SELECT * FROM game_sessions WHERE student=? AND game=? AND status='active' ORDER BY started DESC LIMIT 1").bind(student,gameId).first();if(active)return publicSession(active);
 const snapshot=await gameState(database,student,day);if(snapshot.stage<game.stage)throw Error('Reach the required stage first / أكمل المرحلة المطلوبة أولًا');
 if(gameId==='coloring'&&!coloringScenes.some(s=>s.id===artwork))throw Error('Choose a valid artwork');
 if(gameId==='coloring'&&!snapshot.known.length)throw Error('Approve some memorization first / اعتمد بعض الحفظ أولًا');
 const payload=JSON.stringify({contentVersion:2,...(gameId==='coloring'?{questions:[],unlocked:[artwork],coloring:{scene:artwork,surah:snapshot.known[0],paintings:{}}}:{questions:gameId==='order'?makeAyahPuzzle(id,snapshot.passages):makeMemorizedQuestions(gameId,id,snapshot.passages)})});
 if(gameId==='coloring'){
  if(approvedCost<5)throw Error('Each artwork costs 5 coins / كل رسمة بخمس عملات');
  await database.prepare(`INSERT INTO game_sessions(id,student,game,status,cost,free_day,started,payload)
   SELECT ?,?,'coloring','active',5,NULL,?,? WHERE ${earnedSql}-${spentSql}>=5
   AND NOT EXISTS(SELECT 1 FROM game_sessions WHERE student=? AND game='coloring' AND status='active') ON CONFLICT(id) DO NOTHING`)
   .bind(id,student,new Date().toISOString(),payload,student,student,student).run();
 }else{
 await database.prepare(`WITH wallet AS (SELECT ${earnedSql} AS earned,${spentSql} AS spent,EXISTS(SELECT 1 FROM game_sessions WHERE student=? AND free_day=?) AS used)
 INSERT INTO game_sessions(id,student,game,status,cost,free_day,started,payload)
 SELECT ?,?,?,'active',CASE WHEN ?=0 OR used=0 THEN 0 ELSE ? END,CASE WHEN ?>0 AND used=0 THEN ? ELSE NULL END,?,? FROM wallet
 WHERE MAX(0,earned-spent)>=CASE WHEN ?=0 OR used=0 THEN 0 ELSE ? END
 AND NOT EXISTS(SELECT 1 FROM game_sessions WHERE student=? AND game=? AND status='active')
 AND CASE WHEN ?=0 OR used=0 THEN 0 ELSE ? END<=?
 ON CONFLICT(id) DO NOTHING`).bind(student,student,student,day,id,student,gameId,game.cost,game.cost,game.cost,day,new Date().toISOString(),payload,game.cost,game.cost,student,gameId,game.cost,game.cost,approvedCost).run();
 }
 const row=await database.prepare("SELECT * FROM game_sessions WHERE student=? AND (id=? OR (game=? AND status='active')) ORDER BY started DESC LIMIT 1").bind(student,id,gameId).first();
 if(!row)throw Error('Not enough coins, or your free ticket changed. Refresh and try again. / العملات غير كافية أو تغيّرت التذكرة المجانية. حدّث الصفحة وحاول مجددًا.');return publicSession(row);
}
export async function finishRound(database:any,student:string,id:string,answers:unknown){
 await refreshPracticeContent(database,student);
 const row=await database.prepare('SELECT * FROM game_sessions WHERE id=? AND student=?').bind(id,student).first();if(!row||row.status==='refunded')throw Error('Session unavailable');
 if(row.game==='coloring')throw Error('Save your artwork in the coloring studio');
 const p=JSON.parse(row.payload);const score=gradeRound(p.questions,answers);
 await database.prepare("UPDATE game_sessions SET status='completed',payload=? WHERE id=? AND student=? AND status IN ('active','completed') AND COALESCE(json_extract(payload,'$.score'),-1)<=?").bind(JSON.stringify({...p,score,answers,completedAt:new Date().toISOString()}),id,student,score).run();
 return publicSession(await database.prepare('SELECT * FROM game_sessions WHERE id=? AND student=?').bind(id,student).first());
}
export async function refundAudioRound(database:any,student:string,id:string){
 const row=await database.prepare('SELECT * FROM game_sessions WHERE id=? AND student=?').bind(id,student).first();if(!row||!['listen','next'].includes(row.game)||row.status==='completed')throw Error('This round cannot be refunded');
 // A failed free audio round restores the daily ticket as well as paid coins.
 const result=await database.prepare("UPDATE game_sessions SET status='refunded',free_day=NULL WHERE id=? AND student=? AND game IN ('listen','next') AND status='active'").bind(id,student).run();
 if(!result.meta.changes&&row.status!=='refunded')throw Error('This round was already completed');
 return {ok:true,refunded:row.cost};
}

// A studio ticket remains active so switching scenes and returning never charges again.
export async function saveColoring(database:any,student:string,id:string,value:unknown){
 const row=await database.prepare('SELECT * FROM game_sessions WHERE id=? AND student=?').bind(id,student).first();
 if(!row||row.game!=='coloring'||row.status!=='active')throw Error('Coloring session unavailable');
 const approved=(await database.prepare("SELECT payload FROM assignments WHERE student=? AND status='approved'").bind(student).all()).results;
 const known=learningSnapshot(approved.map((a:any)=>({status:'approved',payload:JSON.parse(a.payload)}))).known;
 const coloring=validateColoring(value,known);const previous=JSON.parse(row.payload);const unlocked=coloringUnlocks(previous);if(!unlocked.includes(coloring.scene)||Object.keys(coloring.paintings).some(scene=>!unlocked.includes(scene)))throw Error('Unlock this artwork first / افتح هذه الرسمة أولًا');for(const [scene,colors] of Object.entries(coloring.paintings)){const old=previous.coloring?.paintings?.[scene]||{};if(Object.values(old).some(c=>c!=='#ffffff')&&!Object.values(colors).some(c=>c!=='#ffffff'))throw Error('Use Restart for 5 coins to clear saved artwork / استخدم إعادة البدء بخمس عملات لمسح رسمة محفوظة');}coloring.paintings={...previous.coloring?.paintings,...coloring.paintings};const payload=JSON.stringify({...JSON.parse(row.payload),coloring});
 const result=await database.prepare("UPDATE game_sessions SET payload=? WHERE id=? AND student=? AND game='coloring' AND status='active' AND payload=?").bind(payload,id,student,row.payload).run();
 if(!result.meta.changes)throw Error('Your artwork changed in another window. Reopen the studio before saving. / تغيّر الرسم في نافذة أخرى. افتح المرسم مجددًا قبل الحفظ.');
 return publicSession({...row,payload});
}

function coloringUnlocks(payload:any):string[]{
 // Earlier studio tickets included existing work; retain those earned unlocks.
 const ids=payload.unlocked||[payload.coloring?.scene,...Object.keys(payload.coloring?.paintings||{})];
 return [...new Set<string>(ids.filter((id:unknown)=>coloringScenes.some(s=>s.id===id)))];
}
export async function unlockColoring(database:any,student:string,id:string,scene:string,maxCost:unknown,restart=false,purchaseId?:string){
 if(!coloringScenes.some(s=>s.id===scene))throw Error('Choose a valid artwork');
 const row=await database.prepare("SELECT * FROM game_sessions WHERE id=? AND student=? AND game='coloring' AND status='active'").bind(id,student).first();
 if(!row)throw Error('Coloring session unavailable');
 const old=JSON.parse(row.payload),unlocked=coloringUnlocks(old);
 if(purchaseId&&old.purchases?.includes(purchaseId))return publicSession(row);
 if(unlocked.includes(scene)&&!restart)return publicSession(row);
 if(restart&&!unlocked.includes(scene))throw Error('Unlock this artwork first');
 if(typeof purchaseId!=='string'||!/^[a-f0-9-]{36}$/i.test(purchaseId))throw Error('Invalid artwork purchase');
 if(maxCost!==5)throw Error('Confirm 5 coins to unlock this artwork');
 const next={...old,purchases:[...(old.purchases||[]).slice(-19),purchaseId],unlocked:[...new Set([...unlocked,scene])],coloring:{...old.coloring,scene,paintings:restart?{...old.coloring.paintings,[scene]:{}}:old.coloring.paintings}};
 const payload=JSON.stringify(next);
 const r=await database.prepare(`UPDATE game_sessions SET cost=cost+5,payload=? WHERE id=? AND student=? AND status='active' AND payload=? AND ${earnedSql}-${spentSql}>=5`).bind(payload,id,student,row.payload,student,student).run();
 if(!r.meta.changes){const latest=await database.prepare('SELECT * FROM game_sessions WHERE id=? AND student=?').bind(id,student).first();if(latest&&JSON.parse(latest.payload).purchases?.includes(purchaseId))return publicSession(latest);throw Error('Not enough coins or your artwork changed. Reopen the studio and try again. / العملات غير كافية أو تغيّر الرسم. افتح المرسم مجددًا وحاول.');}
 return publicSession({...row,cost:row.cost+5,payload});
}
