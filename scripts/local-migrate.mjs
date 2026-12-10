// Export-only helper. Local, fresh development databases only; never deploys.
import {existsSync,readdirSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
if(process.argv.length>2)throw Error('No arguments accepted: local database only');
const config='dist/server/wrangler.json';
if(!existsSync(config))throw Error('Run pnpm run build first');
function execute(sql){const r=spawnSync(process.execPath,['--import','./scripts/sites-env.mjs','./node_modules/wrangler/bin/wrangler.js','d1','execute','DB','--local','--config',config,'--persist-to','.wrangler/state','--command',sql,'--json'],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr||r.stdout);return JSON.parse(r.stdout)}
execute('CREATE TABLE IF NOT EXISTS __qj_export_migrations (name TEXT PRIMARY KEY)');
const applied=new Set(execute('SELECT name FROM __qj_export_migrations').flatMap(x=>x.results||[]).map(x=>x.name));
for(const name of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort()){
 if(applied.has(name)){console.log('Already applied:',name);continue}
 const sql=readFileSync('drizzle/'+name,'utf8');
 execute(sql+"\n;INSERT INTO __qj_export_migrations(name) VALUES('"+name.replaceAll("'","''")+"');");
 console.log('Applied locally:',name);
}
