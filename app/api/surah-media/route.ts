import englishTafseer from '../../../lib/project-zamzam-playlist.json';
import {importPlaylistMedia} from '../../../lib/import-playlist-media';
import {identity,rows,run,db,json,text} from '../../../lib/server';
import {surahById} from '../../../lib/passages';
export const dynamic='force-dynamic';
const setup=async()=>{await run('CREATE TABLE IF NOT EXISTS surah_media(id TEXT PRIMARY KEY,surah INTEGER NOT NULL,title TEXT NOT NULL,language TEXT NOT NULL,type TEXT NOT NULL,url TEXT NOT NULL)');await importPlaylistMedia(db());await importPlaylistMedia(db(),englishTafseer,'youtube:PLOgzoHFjWOqNVDWPGHwjzrEQ9bgMKSKQ1:2026-11-06')};
export async function GET(req:Request){try{
 // Initialize only the compiled catalogue; normal media access remains authenticated.
 await setup();
 const {user,admin}=await identity(req);
 if(!user&&!admin)return json({error:'Sign in required'},401);
 const surah=new URL(req.url).searchParams.get('surah');
 return Response.json({items:surah?await rows('SELECT * FROM surah_media WHERE surah=? ORDER BY title,id',Number(surah)):await rows('SELECT * FROM surah_media ORDER BY surah,title,id')},{headers:{'Cache-Control':'no-store'}});
}catch{return json({error:'Unable to load media'},500)}}
export async function POST(req:Request){try{
 const {admin}=await identity(req);if(!admin)return json({error:'Admin access required'},403);
 const b:any=await req.json();await setup();
 if(b.action==='delete'){await run('DELETE FROM surah_media WHERE id=?',text(b.id,36));return json({ok:true})}
 if(b.action!=='add')return json({error:'Unknown action'},400);
 const surah=Number(b.surah),title=text(b.title,120),language=text(b.language,60),type=text(b.type,60);
 let id='';try{const u=new URL(text(b.url,2048));if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port){if(u.hostname==='youtu.be')id=u.pathname.split('/')[1]||'';if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))id=u.pathname==='/watch'?u.searchParams.get('v')||'':u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1]||''}}catch{}
 if(!Number.isInteger(surah)||!surahById(surah)||!title||!language||!type||!/^[-_a-zA-Z0-9]{11}$/.test(id))return json({error:'Enter a surah, title, language, type and valid HTTPS YouTube video link / أدخل السورة والعنوان واللغة والنوع ورابط يوتيوب صالحًا'},400);
 await run('INSERT INTO surah_media(id,surah,title,language,type,url) VALUES(?,?,?,?,?,?)',crypto.randomUUID(),surah,title,language,type,'https://www.youtube.com/watch?v='+id);
 return json({ok:true});
}catch{return json({error:'Unable to save media'},400)}}
