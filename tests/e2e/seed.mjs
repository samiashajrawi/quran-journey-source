import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {typescriptLoader} from '../helpers/load-ts.mjs';
const root=resolve(import.meta.dirname,'../..');process.chdir(root);
// Local fixture credentials only. Never seed real users or call a remote database.
export const fixturePassword=process.env.QJ_E2E_PASSWORD || (()=>{throw new Error('Set QJ_E2E_PASSWORD to a disposable local test password before running E2E tests')})();
const {passwordHash}=typescriptLoader()('lib/password.ts');
const hash=await passwordHash(fixturePassword),q=s=>"'"+String(s).replaceAll("'","''")+"'";
const scripts=readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort().map(f=>readFileSync('drizzle/'+f,'utf8').replaceAll('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ').replaceAll('CREATE UNIQUE INDEX ', 'CREATE UNIQUE INDEX IF NOT EXISTS '));
const today=new Date().toISOString().slice(0,10),date=offset=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10);
const rows=[['e2e-parent','parent','E2E Parent','E2EPAR01',null,{tourCompleted:1}],['e2e-student','student','E2E Learner','E2ESTU01','e2e-parent',{tourCompleted:1,viewMode:'path'}],['e2e-teacher','teacher','E2E Teacher','E2ETEA01',null,{tourCompleted:1,verified:true}],['e2e-other-parent','parent','E2E Other Parent','E2EPAR02',null,{tourCompleted:1}],['e2e-other-student','student','E2E Other Learner','E2ESTU02','e2e-other-parent',{tourCompleted:1,viewMode:'path'}]];
const cleanup=["DELETE FROM game_sessions WHERE student LIKE 'e2e-%'","DELETE FROM previews WHERE parent LIKE 'e2e-%' OR student LIKE 'e2e-%'","DELETE FROM sessions WHERE student LIKE 'e2e-%'","DELETE FROM links WHERE teacher LIKE 'e2e-%' OR student LIKE 'e2e-%'","DELETE FROM assignments WHERE student LIKE 'e2e-%' OR author LIKE 'e2e-%'","DELETE FROM credentials WHERE user LIKE 'e2e-%'","DELETE FROM notification_reads WHERE user LIKE 'e2e-%'","DELETE FROM login_attempts WHERE id LIKE '%e2e_%'","DELETE FROM people WHERE id LIKE 'e2e-%'"];
const inserts=[];
for(const [id,role,name,code,guardian,meta] of rows){inserts.push(`INSERT INTO people(id,role,name,code,guardian,meta) VALUES(${[id,role,name,code].map(q)},${guardian?q(guardian):'NULL'},${q(JSON.stringify(meta))})`);inserts.push(`INSERT INTO credentials(user,username,password) VALUES(${q(id)},${q(id.replaceAll('-','_'))},${q(hash)})`)}
inserts.push("INSERT INTO links(id,student,teacher,status) VALUES('e2e-link','e2e-student','e2e-teacher','active')");
for(const [id,title,status,level,due,passages,points] of [
 ['e2e-award-a','E2E Memorized Al-Baqara','approved','memorize',today,[{surah:2,from:1,to:246}],50],
 ['e2e-award-b','E2E Memorized Al-Ikhlaas','approved','memorize',today,[{surah:112,from:1,to:4}],50],
 ['e2e-practice','E2E Recite Al-Falaq','assigned','memorize',date(2),[{surah:113,from:1,to:5}],0],
 ['e2e-overdue','E2E Overdue Review','assigned','learning',date(-1),[{surah:112,from:1,to:4}],0],
 ]){const payload={title,instructions:'Recite the assigned passage, then send your practice.',passages,availableNow:true,attachments:[],resources:[],attempts:[],feedback:[],created:new Date().toISOString(),...(status==='approved'?{approvedAt:new Date().toISOString(),points}:{})};inserts.push(`INSERT INTO assignments(id,student,author,status,level,due,payload) VALUES(${q(id)},'e2e-student','e2e-parent',${q(status)},${q(level)},${q(due)},${q(JSON.stringify(payload))})`)}
const output=resolve('.sites-runtime/e2e/seed.sql');mkdirSync(resolve('.sites-runtime/e2e'),{recursive:true});writeFileSync(output,scripts.join('\n')+'\n'+[...cleanup,...inserts].join(';\n')+';\n');
const command=['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','execute','DB','--local','--config','tests/e2e/wrangler.jsonc','--persist-to','.wrangler/state','--file',output,'--yes'];
const r=spawnSync(process.execPath,command,{stdio:'pipe',encoding:'utf8'});if(r.status!==0){process.stderr.write(r.stderr||r.stdout);process.exit(r.status||1)}console.log('Local E2E fixtures ready (only e2e-* accounts are reset).');
