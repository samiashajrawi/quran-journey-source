'use client';
import {apiFetch as fetch} from '../lib/preview-client';
import {useState,useEffect} from 'react';
import {surahs} from '../lib/surahs';
export default function SurahMediaAdmin({ar}:{ar:boolean}){
 const t=(en:string,other:string)=>ar?other:en;
 const [items,setItems]=useState<any[]>([]),[type,setType]=useState('Tafseer'),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function load(){const r=await fetch('/api/surah-media',{cache:'no-store'}),b:any=await r.json();if(!r.ok)throw Error(b.error);setItems(b.items)}
 useEffect(()=>{load().catch(e=>setError(e.message))},[]);
 async function save(body:any){setBusy(true);setError('');try{const r=await fetch('/api/surah-media',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),b:any=await r.json();if(!r.ok)throw Error(b.error);await load();return true}catch(e:any){setError(e.message);return false}finally{setBusy(false)}}
 return <section className="person-card"><h2>{t('Surah media','وسائط السور')}</h2><form onSubmit={async e=>{e.preventDefault();const form=e.currentTarget,f=new FormData(form);if(await save({action:'add',surah:f.get('surah'),title:f.get('title'),url:f.get('url'),language:f.get('language'),type:type==='custom'?f.get('custom'):type})){form.reset();setType('Tafseer')}}}>
 <label>{t('Surah','السورة')}<select name="surah" required><option value="">{t('Select a surah','اختر سورة')}</option>{surahs.map(s=><option key={s.id} value={s.id}>{s.id}. {ar?s.ar:s.en}</option>)}</select></label>
 <label>{t('Video title','عنوان الفيديو')}<input name="title" maxLength={120} required/></label><label>{t('YouTube video link','رابط فيديو يوتيوب')}<input name="url" type="url" dir="ltr" required/></label>
 <label>{t('Video language','لغة الفيديو')}<input name="language" maxLength={60} placeholder={t('e.g. Arabic or English','مثل العربية أو الإنجليزية')} required/></label>
 <label>{t('Type','النوع')}<select value={type} onChange={e=>setType(e.target.value)}><option value="Tafseer">{t('Tafseer','تفسير')}</option><option value="Practice">{t('Practice','تدريب')}</option><option value="Other">{t('Other','أخرى')}</option><option value="custom">{t('Custom type','نوع مخصص')}</option></select></label>
 {type==='custom'&&<label>{t('Custom type name','اسم النوع المخصص')}<input name="custom" maxLength={60} required/></label>}<button className="primary" disabled={busy}>{t('Add video','إضافة فيديو')}</button></form>
 {error&&<p role="alert">{error}</p>}<div className="surah-table-wrap"><table className="surah-table"><thead><tr><th>{t('Surah','السورة')}</th><th>{t('Video','الفيديو')}</th><th>{t('Language','اللغة')}</th><th>{t('Type','النوع')}</th><th>{t('Actions','الإجراءات')}</th></tr></thead><tbody>{items.map(v=><tr key={v.id}><td>{ar?surahs[v.surah-1]?.ar:surahs[v.surah-1]?.en}</td><td><a href={v.url} target="_blank" rel="noreferrer">{v.title} ↗</a></td><td>{v.language}</td><td>{v.type}</td><td><button className="secondary small" disabled={busy} onClick={()=>{if(confirm(t('Remove this video from the library?','هل تريد إزالة هذا الفيديو من المكتبة؟')))save({action:'delete',id:v.id})}}>{t('Remove','إزالة')}</button></td></tr>)}</tbody></table></div></section>
}
