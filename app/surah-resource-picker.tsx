'use client';
import {apiFetch as fetch} from '../lib/preview-client';
import {useEffect,useState} from 'react';
export default function SurahResourcePicker({surah,ar}:{surah:number,ar:boolean}){
 const [items,setItems]=useState<any[]>([]),[error,setError]=useState(false);
 useEffect(()=>{const controller=new AbortController();fetch('/api/surah-media?surah='+surah,{signal:controller.signal}).then(async r=>{if(!r.ok)throw Error();const v:any=await r.json();setItems(v.items)}).catch(e=>{if(e.name!=='AbortError')setError(true)});return()=>controller.abort()},[surah]);
 if(error)return <p role="status">{ar?'تعذّر تحميل مقاطع السورة.':'Could not load videos for this surah.'}</p>;
 if(!items.length)return null;
 return <fieldset><legend>{ar?'مقاطع تدريب اختيارية':'Optional practice videos'}</legend>{items.map(v=><div key={v.id}><label className="check-label"><input type="checkbox" name="resource" value={v.id}/>{v.title} · {v.language} · {v.type}</label><a className="text-button" href={v.url} target="_blank" rel="noreferrer">{ar?'معاينة الفيديو':'Preview video'} ↗</a></div>)}</fieldset>
}
