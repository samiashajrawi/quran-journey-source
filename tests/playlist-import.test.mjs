import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import ts from 'typescript';
const items=JSON.parse(readFileSync(new URL('../lib/ahl-quran-playlist.json',import.meta.url),'utf8'));
const js=ts.transpileModule(readFileSync(new URL('../lib/import-playlist-media.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText;
const module={exports:{}};new Function('require','module','exports',js)(()=>items,module,module.exports);
const {importPlaylistMedia,playlistImportId}=module.exports;
function fixture(){const sql=new DatabaseSync(':memory:');sql.exec('CREATE TABLE surah_media(id TEXT PRIMARY KEY,surah INTEGER,title TEXT,language TEXT,type TEXT,url TEXT);CREATE TABLE media_imports(id TEXT PRIMARY KEY,imported_at TEXT,item_count INTEGER)');let batches=0,failAt=0;const database={prepare(query){function statement(args=[]){return {bind:(...args)=>statement(args),first:async()=>sql.prepare(query).get(...args),run:async()=>sql.prepare(query).run(...args),query,args}}return statement()},async batch(statements){batches++;if(batches===failAt)throw Error('Simulated interruption');sql.exec('BEGIN');try{for(const s of statements)sql.prepare(s.query).run(...s.args);sql.exec('COMMIT')}catch(e){sql.exec('ROLLBACK');throw e}}};return {sql,database,failNextSecondBatch(){failAt=2},rows:()=>sql.prepare('SELECT * FROM surah_media ORDER BY surah').all()}}
test('every link is mapped by the surah number in its title, not playlist position',()=>{assert.equal(items.length,113);const ids=new Set(),surahs=new Set();for(const v of items){assert.equal(v.surah,Number(v.title.match(/Surat\s+(\d+)/)[1]));assert.ok(v.surah>=1&&v.surah<=114);assert.match(v.url,/^https:\/\/www.youtube.com\/watch\?v=[A-Za-z0-9_-]{11}$/);assert.equal(v.language,'Arabic');assert.equal(v.type,'Practice');assert.ok(v.title.length<=120);ids.add(v.id);surahs.add(v.surah)}assert.equal(ids.size,113);assert.equal(surahs.size,113);assert.equal(surahs.has(35),false);assert.equal(items.find(v=>v.surah===36).url,'https://www.youtube.com/watch?v=4JKNV4z5DVI');assert.equal(items.at(-1).surah,114)});
test('import preserves existing media and skips an already linked video',async()=>{const f=fixture();try{const first=items[0];f.sql.prepare('INSERT INTO surah_media VALUES(?,?,?,?,?,?)').run('existing',first.surah,'Existing title','Arabic','Custom',first.url);f.sql.prepare('INSERT INTO surah_media VALUES(?,?,?,?,?,?)').run('other',1,'Another video','English','Tafseer','https://www.youtube.com/watch?v=abcdefghijk');await importPlaylistMedia(f.database);assert.equal(f.rows().length,114);assert.equal(f.rows().find(v=>v.id==='existing').title,'Existing title');const ledger=f.sql.prepare('SELECT * FROM media_imports WHERE id=?').get(playlistImportId);assert.equal(ledger.item_count,113);assert.ok(ledger.imported_at);await importPlaylistMedia(f.database);assert.equal(f.rows().length,114)}finally{f.sql.close()}});
test('later admin deletion is not reimported',async()=>{const f=fixture();try{await importPlaylistMedia(f.database);f.sql.prepare('DELETE FROM surah_media WHERE id=?').run(items[0].id);await importPlaylistMedia(f.database);assert.equal(f.rows().length,112);assert.equal(f.rows().some(v=>v.id===items[0].id),false)}finally{f.sql.close()}});
test('interrupted import safely resumes without duplicates',async()=>{const f=fixture();try{f.failNextSecondBatch();await assert.rejects(()=>importPlaylistMedia(f.database));assert.equal(f.rows().length,40);assert.equal(f.sql.prepare('SELECT COUNT(*) AS n FROM media_imports').get().n,0);await importPlaylistMedia(f.database);assert.equal(f.rows().length,113);assert.equal(new Set(f.rows().map(v=>v.url)).size,113)}finally{f.sql.close()}});

const english=JSON.parse(readFileSync(new URL('../lib/project-zamzam-playlist.json',import.meta.url),'utf8'));
const englishImportId='youtube:PLOgzoHFjWOqNVDWPGHwjzrEQ9bgMKSKQ1:2026-11-06';
test('English tafseer maps all 58 videos, including reversed number placement and multiple parts',()=>{
 assert.equal(english.length,58);assert.equal(new Set(english.map(v=>v.surah)).size,54);assert.equal(new Set(english.map(v=>v.url)).size,58);
 for(const v of english){const match=v.title.match(/\bSurah\s+(\d+)/i)||v.title.match(/^(\d+)\s+Surah\b/i);assert.ok(match);assert.equal(v.surah,Number(match[1]));assert.equal(v.language,'English');assert.equal(v.type,'Tafseer');assert.ok(v.title.length<=120)}
 for(const surah of [2,3]){const parts=english.filter(v=>v.surah===surah);assert.equal(parts.length,3);assert.deepEqual(parts.map(v=>Number(v.title.match(/Part\s+(\d+)/i)[1])),[1,2,3]);assert.equal(new Set(parts.map(v=>v.id)).size,3)}
 assert.equal(english.find(v=>v.url.endsWith('uWrDYrcIbYo')).surah,84);
});
test('independent playlist imports preserve all parts and skip the two existing videos',async()=>{
 const f=fixture();try{
  await importPlaylistMedia(f.database);
  for(const v of english.filter(v=>[1,114].includes(v.surah)))f.sql.prepare('INSERT INTO surah_media VALUES(?,?,?,?,?,?)').run('existing-'+v.surah,v.surah,'Existing manual title','English','Tafseer',v.url);
  const before=f.rows().length;await importPlaylistMedia(f.database,english,englishImportId);
  assert.equal(f.rows().length-before,56);assert.equal(f.rows().length,171);
  for(const v of english)assert.equal(f.rows().filter(row=>row.url===v.url&&row.surah===v.surah).length,1);
  for(const surah of [2,3])assert.equal(f.rows().filter(v=>v.surah===surah&&v.type==='Tafseer').length,3);
  assert.equal(f.rows().find(v=>v.id==='existing-1').title,'Existing manual title');
  assert.equal(f.sql.prepare('SELECT COUNT(*) AS n FROM media_imports').get().n,2);
  await importPlaylistMedia(f.database,english,englishImportId);assert.equal(f.rows().length,171);
  f.sql.prepare('DELETE FROM surah_media WHERE id=?').run(english.find(v=>v.surah===2).id);
  await importPlaylistMedia(f.database,english,englishImportId);assert.equal(f.rows().length,170);
 }finally{f.sql.close()}
});
