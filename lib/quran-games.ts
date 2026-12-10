import {journeyProgress} from './journey';
import {surahs} from './surahs';
import {getPassages,verseCount} from './passages';
export const gameCatalogue=[
 {id:'coloring',icon:'🎨',stage:2,cost:5,en:'Coloring Studio',ar:'مرسم الألوان',descriptionEn:'Recall a memorized passage, color detailed scenes of creation, and print your artwork. Each artwork costs 5 coins; resume it free.',descriptionAr:'استذكر مقطعًا من حفظك، ولوّن مشاهد مفصّلة من خلق الله واطبع رسمتك. كل رسمة بخمس عملات ومتابعتها مجانية.'},
 {id:'order',icon:'🧩',stage:1,cost:5,en:'Ayah Puzzle',ar:'رتّب الآيات',descriptionEn:'Drag ayah picture cards into order using passages you have memorized.',descriptionAr:'اسحب بطاقات صور الآيات ورتّبها من المقاطع التي حفظتها.'},
 {id:'letters',icon:'🌸',stage:1,cost:0,en:'Letter Garden',ar:'حديقة الحروف',descriptionEn:'Find the first Arabic letter in words from your approved memorization.',descriptionAr:'تعرّف على أول حرف في كلمات من حفظك المعتمد.'},
 {id:'surahs',icon:'🗺️',stage:1,cost:5,en:'Surah Explorer',ar:'مستكشف السور',descriptionEn:'Discover the numbers of surahs you have memorized.',descriptionAr:'اكتشف أرقام السور التي حفظتها.'},
 {id:'listen',icon:'🎧',stage:2,cost:5,en:'Listen & Discover',ar:'استمع واكتشف',descriptionEn:'Listen to an approved memorized ayah and identify its surah.',descriptionAr:'استمع إلى آية من حفظك المعتمد وتعرّف على سورتها.'},
 {id:'missing',icon:'🔎',stage:3,cost:5,en:'Find the Missing Ayah',ar:'اكتشف الآية الناقصة',descriptionEn:'Find the missing ayah between two ayahs you have memorized.',descriptionAr:'اختر الآية الناقصة بين آيتين من حفظك المعتمد.'},
 {id:'next',icon:'🎶',stage:3,cost:5,en:'What Comes Next?',ar:'ما الآية التالية؟',descriptionEn:'Listen to a memorized ayah and choose the ayah that comes next.',descriptionAr:'استمع إلى آية من حفظك واختر الآية التي تليها.'},
 {id:'detective',icon:'🕵️',stage:4,cost:5,en:'Surah Detective',ar:'محقق السور',descriptionEn:'Read an ayah clue and discover which memorized surah it belongs to.',descriptionAr:'اقرأ الآية واكتشف سورتها من السور التي حفظتها.'},
 {id:'connections',icon:'🔗',stage:4,cost:5,en:'Ayah Connections',ar:'صل الآية',descriptionEn:'Match the beginning of a memorized ayah to its ending.',descriptionAr:'صل بداية الآية بنهايتها من حفظك المعتمد.'},
].sort((a,b)=>a.stage-b.stage);
export type Question={id:string;kind:string;word?:string;surah?:number;audio?:string;before?:string;after?:string;from?:number;to?:number;options:{value:string;en:string;ar:string}[];answer:string};
export function learningSnapshot(assignments:any[]){
 const refs=getPassages(assignments.filter(a=>a.status==='approved').flatMap(a=>getPassages(a.payload?.passages)));
 const diamonds=refs.reduce((n,p)=>n+p.to-p.from+1,0);
 return {passages:refs,orderAvailable:orderRanges(refs).length>0,diamonds,stage:journeyProgress(diamonds).stage,known:surahs.filter(s=>verseCount(refs,s.id)>0).map(s=>s.id)};
}
export function random(seed:string){let state=2166136261;for(const c of seed)state=Math.imul(state^c.charCodeAt(0),16777619);return()=>{state+=0x6d2b79f5;let t=state;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
export function publicQuestions(questions:Question[]){return questions.map(({answer,...q})=>['listen','detective'].includes(q.kind)?{...q,surah:undefined,from:undefined,to:undefined}:q)}
export function gradeRound(questions:Question[],answers:unknown){
 if(!Array.isArray(answers)||answers.length!==questions.length||answers.some((a,i)=>questions[i].kind==='order'?!validOrder(questions[i],a):typeof a!=='string'||!questions[i].options.some(o=>o.value===a)))throw Error('Answer each question / أجب عن كل سؤال');
 return questions.reduce((score,q,i)=>score+(answers[i]===q.answer?1:0),0);
}

// Whole short surahs (3–7 ayahs), otherwise 5–6 consecutive approved ayahs.
export function orderRanges(value:unknown){
 return getPassages(value).filter(p=>{const n=p.to-p.from+1,s=surahs[p.surah-1];return n>=5||(p.from===1&&p.to===s.count&&s.count>=3&&s.count<=7)});
}
export function validOrder(q:Question,value:unknown):value is string{
 if(typeof value!=='string')return false;
 const ids=value.split('|');return ids.length===q.options.length&&new Set(ids).size===ids.length&&ids.every(id=>q.options.some(o=>o.value===id));
}
