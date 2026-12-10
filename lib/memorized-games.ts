import data from './data/quran-uthmani.json';
import {surahs} from './surahs';
import {getPassages} from './passages';
import {random,orderRanges,type Question} from './quran-games';
type Verse={surah:number;ayah:number;text:string};
export const memorizedGameIds=['letters','surahs','listen','missing','next','detective','connections'];
function material(passages:unknown){
 const refs=getPassages(passages),verses:Verse[]=[];
 for(const p of refs)for(let ayah=p.from;ayah<=p.to;ayah++)verses.push({surah:p.surah,ayah,text:(data.surahs as Record<string,string[]>)[String(p.surah)][ayah-1]});
 const known=[...new Set(verses.map(v=>v.surah))],texts=[...new Set(verses.map(v=>v.text))];
 const present=new Set(verses.map(v=>v.surah+':'+v.ayah));
 const next=verses.filter(v=>present.has(v.surah+':'+(v.ayah+1)));
 const missing=verses.filter(v=>present.has(v.surah+':'+(v.ayah-1))&&present.has(v.surah+':'+(v.ayah+1)));
 const sources=new Map<string,Set<number>>();for(const v of verses){const ids=sources.get(v.text)||new Set<number>();ids.add(v.surah);sources.set(v.text,ids)}
 const detective=verses.filter(v=>sources.get(v.text)?.size===1);
 const wordMap=new Map<string,string>();for(const v of verses)for(const word of v.text.split(' ')){const first=word.match(/[\u0621-\u063A\u0641-\u064A\u0671]/)?.[0];if(first)wordMap.set(word,first==='ٱ'?'ا':first)}
 const words=[...wordMap].map(([word,letter])=>({word,letter})),letters=[...new Set(words.map(w=>w.letter))];
 const connections=verses.flatMap(v=>{const words=v.text.split(' ');if(words.length<4)return [];const half=Math.floor(words.length/2);return [{...v,beginning:words.slice(0,half).join(' '),ending:words.slice(half).join(' ')}]});
 // Exclude repeated beginnings with different endings, so every clue has one answer.
 const beginnings=new Map<string,Set<string>>();for(const v of connections){const ends=beginnings.get(v.beginning)||new Set<string>();ends.add(v.ending);beginnings.set(v.beginning,ends)}
 const pairs=connections.filter(v=>beginnings.get(v.beginning)?.size===1);
 return {refs,verses,known,texts,next,missing,detective,words,letters,pairs};
}
export function memorizedGameAvailability(passages:unknown){const m=material(passages);return {
 order:orderRanges(m.refs).length>0,letters:m.letters.length>=2,surahs:m.known.length>=2,listen:m.known.length>=2&&m.detective.length>0,
 missing:m.missing.length>0&&m.texts.length>=2,next:m.next.length>0&&m.texts.length>=2,
 detective:m.known.length>=2&&m.detective.length>0,connections:new Set(m.pairs.map(v=>v.ending)).size>=2
}}
export function makeMemorizedQuestions(game:string,seed:string,passages:unknown):Question[]{
 const m=material(passages),available=memorizedGameAvailability(passages);
 if(!(available as Record<string,boolean>)[game])throw Error('More approved memorization is needed for this game / تحتاج هذه اللعبة إلى حفظ معتمد إضافي');
 const rand=random(seed),shuffle=<T,>(values:T[])=>{const list=[...values];for(let i=list.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list};
 const pick=<T,>(pool:T[])=>{const list=shuffle(pool);return Array.from({length:5},(_,i)=>list[i%list.length])};
 function choices(correct:string,pool:string[]){const values=shuffle([correct,...shuffle([...new Set(pool)].filter(v=>v!==correct)).slice(0,3)]);const options=values.map((text,i)=>({value:String.fromCharCode(65+i),en:text,ar:text}));return {options,answer:options[values.indexOf(correct)].value}}
 const verse=(surah:number,ayah:number)=>(data.surahs as Record<string,string[]>)[String(surah)][ayah-1];
 const names=(correct:number)=>{const values=shuffle([correct,...shuffle(m.known.filter(n=>n!==correct)).slice(0,3)]);return {options:values.map((n,i)=>({value:String.fromCharCode(65+i),en:surahs[n-1].en,ar:surahs[n-1].ar})),answer:String.fromCharCode(65+values.indexOf(correct))}};
 if(game==='letters')return pick(m.words).map((w,i)=>({id:String(i),kind:'letter',word:w.word,...choices(w.letter,m.letters)}));
 if(game==='surahs')return pick(m.known).map((surah,i)=>({id:String(i),kind:'number',surah,...choices(String(surah),m.known.map(String))}));
 if(game==='listen')return pick(m.detective).map((v,i)=>({id:String(i),kind:'listen',surah:v.surah,from:v.ayah,audio:audio(v.surah,v.ayah),...names(v.surah)}));
 if(game==='missing')return pick(m.missing).map((v,i)=>({id:String(i),kind:'missing',surah:v.surah,from:v.ayah-1,to:v.ayah+1,before:verse(v.surah,v.ayah-1),after:verse(v.surah,v.ayah+1),...choices(v.text,m.texts)}));
 if(game==='next')return pick(m.next).map((v,i)=>({id:String(i),kind:'next',surah:v.surah,from:v.ayah,audio:audio(v.surah,v.ayah),...choices(verse(v.surah,v.ayah+1),m.texts)}));
 if(game==='detective')return pick(m.detective).map((v,i)=>({id:String(i),kind:'detective',surah:v.surah,word:v.text,...names(v.surah)}));
 if(game==='connections')return pick(m.pairs).map((v,i)=>({id:String(i),kind:'connections',surah:v.surah,from:v.ayah,word:v.beginning,...choices(v.ending,m.pairs.map(v=>v.ending))}));
 throw Error('Unknown game');
}
function audio(surah:number,ayah:number){return `https://everyayah.com/data/Husary_64kbps/${String(surah).padStart(3,'0')}${String(ayah).padStart(3,'0')}.mp3`}
