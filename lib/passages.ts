import {surahs} from './surahs';
import {levels} from './core';
export type Passage={surah:number;from:number;to:number};
export const surahById=(id:number)=>surahs[id-1];
export function passages(value:unknown):Passage[]{
 if(!Array.isArray(value)||!value.length||value.length>6236)throw Error('Select a surah and ayah range / اختر سورة ونطاق الآيات');
 const ordered=value.map(v=>{if(!v||!Number.isInteger(v.surah)||!Number.isInteger(v.from)||!Number.isInteger(v.to))throw Error('Use whole ayah numbers / استخدم أرقام آيات صحيحة');const chapter=surahById(v.surah);if(!chapter||v.from<1||v.to<v.from||v.to>chapter.count)throw Error('Ayah range is outside the surah / نطاق الآيات خارج السورة');return {surah:v.surah,from:v.from,to:v.to}}).sort((a,b)=>a.surah-b.surah||a.from-b.from||a.to-b.to);
 const result:Passage[]=[];for(const p of ordered){const last=result.at(-1);if(last&&last.surah===p.surah&&p.from<=last.to+1)last.to=Math.max(last.to,p.to);else result.push(p)}return result;
}
export function getPassages(value:unknown){try{return passages(value)}catch{return []}}
export function verseCount(list:Passage[],surah:number){return getPassages(list.filter(p=>p.surah===surah)).reduce((n,p)=>n+p.to-p.from+1,0)}
export function mergePassages(inputs:Passage[][],approved:Passage[]){
 if(inputs.some(p=>!p.length))throw Error('Add surah and ayah details to each review before merging / أضف السورة والآيات لكل مراجعة قبل الدمج');
 const combined=passages(inputs.flat());const ids=[...new Set(combined.map(p=>p.surah))];
 if(ids.length>1){for(const input of inputs)for(const id of new Set(input.map(p=>p.surah)))if(verseCount(input,id)!==surahById(id).count||verseCount(approved,id)!==surahById(id).count)throw Error('Merge parts within one surah first. Only fully memorized whole surahs can be combined across surahs. / ادمج أجزاء السورة أولًا. لا تُدمج سور مختلفة إلا إذا كانت كاملة ومعتمدة الحفظ.');}
 return combined;
}
export function passageLabel(list:Passage[],ar=false){return list.map(p=>{const s=surahById(p.surah);return `${ar?s.ar:s.en} ${p.from===p.to?p.from:`${p.from}–${p.to}`}`}).join(ar?'، ':' · ')}
export function mergeTitle(list:Passage[],ar=false){
 const refs=getPassages(list);
 return [...new Set(refs.map(p=>p.surah))].map(id=>{
  const s=surahById(id),name=ar?s.ar:s.en,ranges=refs.filter(p=>p.surah===id);
  if(ranges.length===1&&ranges[0].from===1&&ranges[0].to===s.count)return name;
  return name+' '+ranges.map(p=>p.from===p.to?String(p.from):p.from+'–'+p.to).join(ar?'، ':', ');
 }).join(ar?'؛ ':' · ');
}
export function surahProgress(assignments:any[]){
 const bySurah=new Map<number,{approved:Passage[];tasks:any[]}>();
 for(const a of assignments){const refs=getPassages(a.payload?.passages);for(const id of new Set(refs.map(p=>p.surah))){const entry=bySurah.get(id)||{approved:[],tasks:[]};entry.tasks.push(a);if(a.status==='approved')entry.approved.push(...refs.filter(p=>p.surah===id));bySurah.set(id,entry)}}
 return Array.from(bySurah,([id,p])=>{const chapter=surahById(id),learned=verseCount(p.approved,id);const upcoming=p.tasks.filter(a=>['assigned','retry'].includes(a.status)).sort((a,b)=>a.due.localeCompare(b.due));const active=p.tasks.filter(a=>['assigned','retry','submitted'].includes(a.status));const reviewLevels=levels.filter(l=>l!=='memorize'&&active.some(a=>a.level===l));const recent=[...p.tasks].sort((a,b)=>{const date=(x:any)=>x.payload.attempts?.at(-1)?.at||x.payload.approvedAt||x.payload.created||x.due;return date(b).localeCompare(date(a))});const last=recent.find(a=>a.payload.attempts?.length)||recent[0];return {chapter,learned,percent:Math.floor(100*learned/chapter.count),reviewLevels,next:upcoming[0],last}}).sort((a,b)=>a.chapter.id-b.chapter.id);
}
