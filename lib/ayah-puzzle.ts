import data from './data/quran-uthmani.json';
import {orderRanges,random,type Question} from './quran-games';
import {surahs} from './surahs';
export function makeAyahPuzzle(seed:string,passages:unknown):Question[]{
 const ranges=orderRanges(passages);if(!ranges.length)throw Error('Approve a short surah or at least 5 consecutive ayahs first / اعتمد حفظ سورة قصيرة أو ٥ آيات متتالية أولًا');
 const rand=random(seed),p=ranges[Math.floor(rand()*ranges.length)],chapter=surahs[p.surah-1];
 const whole=p.from===1&&p.to===chapter.count&&chapter.count<=7;
 const length=whole?chapter.count:Math.min(p.to-p.from+1,rand()<.5?5:6);
 const from=whole?1:p.from+Math.floor(rand()*(p.to-p.from-length+2));
 const text=(data.surahs as Record<string,string[]>)[String(p.surah)];
 const shuffle=<T,>(list:T[])=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list};
 // Opaque per-round IDs hide both verse numbers and the answer order.
 const ids=shuffle(Array.from({length},(_,i)=>String.fromCharCode(65+i)));
 const options=shuffle(ids.map((value,i)=>({value,en:text[from+i-1],ar:text[from+i-1]})));
 const answer=ids.join('|');if(options.map(o=>o.value).join('|')===answer)options.push(options.shift()!);
 return [{id:'0',kind:'order',surah:p.surah,from,to:from+length-1,options,answer}];
}
