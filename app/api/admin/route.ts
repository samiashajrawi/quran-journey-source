import {identity,db,rows,one,run,hash,json} from '../../../lib/server';
export const dynamic='force-dynamic';
export async function GET(req:Request){
 const a=await identity(req);
 if(!a.admin&&!a.owner)return json({error:'Admin access required'},403);
 return Response.json({owner:!!a.owner,users:await rows("SELECT p.id,p.name,p.role,c.username,coalesce(json_extract(p.meta,'$.delegatedAdmin'),0) AS admin FROM people p LEFT JOIN credentials c ON c.user=p.id WHERE p.role IN ('parent','teacher') ORDER BY p.name")},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(req:Request){try{
 const a=await identity(req);
 if(!a.admin&&!a.owner)return json({error:'Admin access required'},403);
 const b:any=await req.json();
 const target=await one("SELECT p.id,p.role,p.meta,c.username FROM people p LEFT JOIN credentials c ON c.user=p.id WHERE p.id=? AND p.role IN ('parent','teacher')",String(b.id||''));
 if(!target)return json({error:'Account not found'},404);
 if(b.action==='delete'){
  if(!a.owner||b.confirmed!==true||target.id===a.user?.id||target.id===a.adult?.userId)return json({error:'Action not allowed'},403);
  const guardian=target.role==='parent'?target.id:null;
  const children="SELECT id FROM people WHERE role='student' AND guardian=?";
  const members="SELECT id FROM people WHERE id=? OR (role='student' AND guardian=?)";
  const statements=[
   db().prepare("DELETE FROM login_attempts WHERE id IN (SELECT 'account:'||username FROM credentials WHERE user IN ("+members+"))").bind(target.id,guardian),
   ...[['credentials','user'],['sessions','student'],['notification_reads','user']].map(([table,col])=>db().prepare("DELETE FROM "+table+" WHERE "+col+" IN ("+members+")").bind(target.id,guardian)),
   db().prepare("DELETE FROM previews WHERE parent=? OR student IN ("+children+")").bind(target.id,guardian),
   db().prepare("DELETE FROM links WHERE teacher=? OR student IN ("+children+")").bind(target.id,guardian),
   db().prepare("DELETE FROM game_sessions WHERE student IN ("+children+")").bind(guardian),
   db().prepare("DELETE FROM assignments WHERE student IN ("+children+")").bind(guardian),
   db().prepare("DELETE FROM people WHERE id IN ("+members+")").bind(target.id,guardian),
  ];
  await db().batch(statements);
  return json({ok:true});
 }
 if(b.action==='grant'&&a.owner&&typeof b.enabled==='boolean'&&target.id!==a.user?.id&&target.id!==a.adult?.userId){
  await run("UPDATE people SET meta=json_set(meta,'$.delegatedAdmin',?) WHERE id=?",Number(b.enabled),target.id);
  if(!b.enabled)await run("DELETE FROM sessions WHERE student=? AND id LIKE 'reset:%'",target.id);
  return json({ok:true});
 }
 // Only the owner can issue resets: a delegate could otherwise reset the owner's local credentials.
 if(b.action==='reset'&&a.owner&&b.confirmed===true&&target.username){
  const code=crypto.randomUUID()+crypto.randomUUID();
  await db().batch([
   db().prepare("DELETE FROM sessions WHERE student=? AND id LIKE 'reset:%'").bind(target.id),
   db().prepare('INSERT INTO sessions(id,student,expires) VALUES(?,?,?)').bind('reset:'+await hash(code),target.id,Date.now()+900000),
  ]);
  return Response.json({code},{headers:{'Cache-Control':'no-store'}});
 }
 return json({error:'Action not allowed'},403);
}catch{return json({error:'Unable to complete admin action'},400)}}
