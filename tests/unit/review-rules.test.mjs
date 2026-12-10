import {test} from 'node:test';
import assert from 'node:assert/strict';
import {typescriptLoader} from '../helpers/load-ts.mjs';
const load=typescriptLoader(),core=load('lib/core.ts'),p=load('lib/passages.ts');
for(const [level,date,expected] of [
 ['learning','2026-12-31','2027-01-01'],['practicing','2026-12-28','2027-01-04'],
 ['confident','2026-02-20','2026-03-06'],['strong','2026-01-31','2026-02-28'],
 ['strong','2028-01-31','2028-02-29'],['strong','2026-12-31','2027-01-31'],
])test(`${level} review on ${date} is due ${expected}`,()=>{const now=new Date(date+'T18:35:00Z'),copy=now.getTime();assert.equal(core.nextDue(level,now),expected);assert.equal(now.getTime(),copy)});
test('review promotion allows only the current or next review level',()=>{
 for(const [from,to] of [['memorize','learning'],['learning','learning'],['learning','practicing'],['practicing','confident'],['confident','strong'],['strong','strong']])assert.equal(core.canAdvance(from,to),true,`${from} -> ${to}`);
 for(const [from,to] of [['memorize','strong'],['learning','confident'],['strong','learning'],['practicing','memorize'],['unknown','learning'],['learning','unknown']])assert.equal(core.canAdvance(from,to),false,`${from} -> ${to}`);
});
test('overlapping and adjacent ayahs count once; inputs remain unchanged',()=>{const refs=[{surah:1,from:4,to:7},{surah:1,from:1,to:4},{surah:112,from:1,to:4}],original=structuredClone(refs);assert.deepEqual(p.passages(refs),[{surah:1,from:1,to:7},{surah:112,from:1,to:4}]);assert.equal(p.verseCount(refs,1),7);assert.deepEqual(refs,original)});
test('invalid ranges reject fractional, reversed, missing and out-of-surah ayahs',()=>{for(const refs of [[],null,[{surah:0,from:1,to:3}],[{surah:115,from:1,to:3}],[{surah:1,from:0,to:2}],[{surah:1,from:3,to:2}],[{surah:1,from:1,to:8}],[{surah:1,from:1.5,to:3}]]){assert.throws(()=>p.passages(refs));assert.deepEqual(p.getPassages(refs),[])}});
test('only approved work adds progress and overlapping reviews never duplicate credit',()=>{const tasks=[{id:'a',status:'approved',level:'memorize',due:'2026-11-10',payload:{passages:[{surah:1,from:1,to:4}]}},{id:'b',status:'approved',level:'learning',due:'2026-11-11',payload:{passages:[{surah:1,from:3,to:5}]}},{id:'c',status:'submitted',level:'memorize',due:'2026-11-12',payload:{passages:[{surah:1,from:6,to:7}]}}];const [row]=p.surahProgress(tasks);assert.equal(row.learned,5);assert.equal(row.percent,71)});
test('parts merge within a surah; different surahs require approved whole-surah tasks',()=>{const part=[{surah:1,from:1,to:4}],rest=[{surah:1,from:5,to:7}],whole=[{surah:1,from:1,to:7}],other=[{surah:112,from:1,to:4}];assert.deepEqual(p.mergePassages([part,rest],[]),whole);assert.throws(()=>p.mergePassages([part,other],[...whole,...other]));assert.throws(()=>p.mergePassages([whole,other],whole));assert.deepEqual(p.mergePassages([whole,other],[...whole,...other]),[...whole,...other])});
test('merge titles keep ayah ranges until the entire surah is included',()=>{assert.match(p.mergeTitle([{surah:1,from:2,to:4}]),/2–4/);assert.doesNotMatch(p.mergeTitle([{surah:1,from:1,to:7}]),/1–7/);assert.match(p.mergeTitle([{surah:1,from:2,to:4}],true),/الفاتحة/)});
