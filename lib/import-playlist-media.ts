import items from './ahl-quran-playlist.json';
export const playlistImportId='youtube:PLgq3Wz3bNspZiCllYt5Ey2H501LafiVr3:2026-11-06';
// A fixed, owner-requested catalogue import; request parameters cannot add media.
// The ledger prevents later admin deletions from being undone on future requests.
export async function importPlaylistMedia(database:any,catalogue=items,importId=playlistImportId){
 if(await database.prepare('SELECT id FROM media_imports WHERE id=?').bind(importId).first())return;
 for(let offset=0;offset<catalogue.length;offset+=40){
  await database.batch(catalogue.slice(offset,offset+40).map(v=>database.prepare(`INSERT OR IGNORE INTO surah_media(id,surah,title,language,type,url)
   SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM surah_media WHERE surah=? AND url=?)
   AND NOT EXISTS(SELECT 1 FROM media_imports WHERE id=?)`).bind(v.id,v.surah,v.title,v.language,v.type,v.url,v.surah,v.url,importId)));
 }
 await database.prepare('INSERT OR IGNORE INTO media_imports(id,imported_at,item_count) VALUES(?,?,?)').bind(importId,new Date().toISOString(),catalogue.length).run();
}
