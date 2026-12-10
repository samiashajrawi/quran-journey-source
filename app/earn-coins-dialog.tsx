'use client';
import {useEffect,useRef} from 'react';
import {BookOpen,ArrowLeft,ArrowRight,X} from 'lucide-react';
import CoinStack from './coin-stack';
export default function EarnCoinsDialog({ar,balance,price,onClose,onAssignments}:{ar:boolean;balance:number;price:number;onClose:()=>void;onAssignments?:()=>void}){
 const t=(en:string,arabic:string)=>ar?arabic:en,button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;button.current?.focus();const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};document.addEventListener('keydown',escape);return()=>{document.removeEventListener('keydown',escape);previous?.focus()}},[]);
 return <div className="modal-backdrop earn-coins-backdrop" onClick={onClose}><section role="dialog" aria-modal="true" aria-labelledby="earn-coins-title" className="modal earn-coins-dialog" dir={ar?'rtl':'ltr'} onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key!=='Tab')return;const items=Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}}>
  <button className="close" aria-label={t('Close','إغلاق')} onClick={onClose}><X size={20}/></button>
  <div className="earn-coins-art" aria-hidden="true"><BookOpen size={45}/><span>✦</span><CoinStack/></div>
  <h2 id="earn-coins-title">{t('Your next adventure is waiting!','مغامرتك التالية بانتظارك!')}</h2>
  <p>{t(`You need ${Math.max(0,price-balance)} more coins to play.`,`تحتاج إلى ${Math.max(0,price-balance)} عملات إضافية للّعب.`)}</p>
  <div className="earn-coins-mission"><b>{t('A little Quran practice unlocks more fun.','قليل من التدريب على القرآن يفتح لك مزيدًا من المرح.')}</b><p>{t('Complete a memorization or review assignment. Your parent or teacher will add coins when they approve your work. Keep going—you’re growing with every effort!','أكمل مهمة حفظ أو مراجعة. ستحصل على العملات عندما يعتمد ولي أمرك أو معلمك عملك. واصل التقدّم، فكل محاولة تساعدك على النمو!')}</p></div>
  <div className="earn-coins-balance"><span><CoinStack/> {balance} {t('your coins','عملاتك')}</span><span>{price} {t('coins needed','عملات مطلوبة')}</span></div>
  <div className="button-row">{onAssignments&&<button ref={button} className="primary" onClick={()=>{onClose();onAssignments()}}><BookOpen size={18}/>{t('Go to assignments','اذهب إلى المهام')}{ar?<ArrowLeft size={16}/>:<ArrowRight size={16}/>}</button>}<button ref={onAssignments?undefined:button} className="secondary" onClick={onClose}>{t('Keep exploring','متابعة الاستكشاف')}</button></div>
 </section></div>;
}
