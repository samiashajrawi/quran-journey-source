'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {X,ArrowLeft,ArrowRight} from 'lucide-react';
import {tourPlacement} from '../lib/tour-layout';
import {onboardingSteps,onboardingStartPage,onboardingSummary} from '../lib/onboarding';
type Rect={top:number;left:number;width:number;height:number};
type Props={role:string;ar:boolean;page:string;onNavigate:(page:string)=>void;onFinish:()=>Promise<void>};
export default function GuidedTour({role,ar,page,onNavigate,onFinish}:Props){
 const steps=useMemo(()=>onboardingSteps(role),[role]);
 const [index,setIndex]=useState(0),[rect,setRect]=useState<Rect|null>(null),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const [position,setPosition]=useState<{top:number;left:number;width:number}|null>(null),[expanded,setExpanded]=useState(false);
 const dialog=useRef<HTMLDivElement>(null),next=useRef<HTMLButtonElement>(null);
 const step=steps[index],t=(en:string,arabic:string)=>ar?arabic:en;
 useEffect(()=>{setExpanded(false);onNavigate(step.page)},[step,onNavigate]);
 useEffect(()=>{
  if(page!==step.page){setRect(null);return}
  let frame=0;
  const measure=()=>{const found=Array.from(document.querySelectorAll<HTMLElement>(step.target)).find(el=>el.getBoundingClientRect().height>0);const fallback=document.querySelector<HTMLElement>('.page-heading')||document.querySelector<HTMLElement>('.topbar');const target=found&&found.getBoundingClientRect().height?found:fallback;const anchor=target&&target.getBoundingClientRect().height>innerHeight*.45?(target.querySelector<HTMLElement>('h2,h1,button')||target):target;const r=anchor?.getBoundingClientRect();if(!r||r.height===0){setRect(null);return}const top=Math.max(8,r.top-7),left=Math.max(8,r.left-7),right=Math.min(innerWidth-8,r.right+7),bottom=Math.min(innerHeight-8,r.bottom+7);setRect(right>left&&bottom>top?{top,left,width:right-left,height:bottom-top}:null)};
  const target=Array.from(document.querySelectorAll<HTMLElement>(step.target)).find(el=>el.getBoundingClientRect().height>0);target?.scrollIntoView({block:'center',behavior:'instant'});
  const update=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(measure)};
  update();next.current?.focus({preventScroll:true});window.addEventListener('resize',update);window.addEventListener('scroll',update,true);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',update);window.removeEventListener('scroll',update,true)};
 },[page,step]);
 useEffect(()=>{
  const place=()=>{const el=dialog.current;if(!el)return;const width=document.documentElement.clientWidth,height=window.visualViewport?.height||innerHeight,cardWidth=Math.min(width-24,height<=500?300:width<=640?310:350);setPosition({...tourPlacement({width,height},{width:cardWidth,height:el.offsetHeight},rect),width:cardWidth})};
  const observer=new ResizeObserver(place);if(dialog.current)observer.observe(dialog.current);place();window.addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);
  return()=>{observer.disconnect();window.removeEventListener('resize',place);window.visualViewport?.removeEventListener('resize',place)};
 },[rect,index,expanded]);
 useEffect(()=>{const prior=document.activeElement as HTMLElement|null;return()=>prior?.focus?.({preventScroll:true})},[]);
 async function finish(){if(saving)return;setSaving(true);setError('');try{await onFinish();onNavigate(onboardingStartPage(role))}catch{setError(t('Could not save your tour preference. Please try again.','تعذّر حفظ تفضيل الجولة. حاول مجددًا.'));setSaving(false)}}
 return <div className="guided-tour" dir={ar?'rtl':'ltr'}>
  <svg className="tour-shade" width="100%" height="100%" aria-hidden="true"><defs><mask id="tour-spotlight"><rect width="100%" height="100%" fill="white"/>{rect&&<rect x={rect.left} y={rect.top} width={rect.width} height={rect.height} rx="14" fill="black"/>}</mask></defs><rect width="100%" height="100%" fill="#13243d66" mask="url(#tour-spotlight)"/></svg>
  {rect&&<div className="tour-highlight" style={rect} aria-hidden="true"/>}
  <div ref={dialog} className={'tour-card'+(expanded?' expanded':'')} style={position||undefined} role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-description" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();if(!saving)void finish()}if(e.key==='Tab'){const buttons=dialog.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');if(!buttons?.length){e.preventDefault();return}const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}}}>
   <div className="tour-card-top"><span className="tour-label">{t('A little help getting started','خطواتك الأولى بسهولة')}</span><button type="button" className="tour-close" disabled={saving} aria-label={t('Skip tour','تخطّي الجولة')} onClick={()=>void finish()}><X size={18}/></button></div>
   <div className="tour-copy" aria-live="polite" aria-atomic="true"><span className="tour-icon" aria-hidden="true">{step.icon}</span><small className="tour-step-count">{t('Step','الخطوة')} {index+1} / {steps.length}</small><h2 id="tour-title">{step.title[ar?1:0]}</h2><p id="tour-description"><span className="tour-short">{onboardingSummary(step,ar)}</span><span className="tour-full">{step.body[ar?1:0]}</span></p></div>
   <button type="button" className="text-button tour-details" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?t("Less detail","تفاصيل أقل"):t("More detail","تفاصيل أكثر")}</button><div className="tour-dots" aria-hidden="true">{steps.map((_,i)=><span key={i} className={i===index?'current':i<index?'done':''}/>)}</div>
   {error&&<p role="alert" className="error-inline">{error}</p>}
   <div className="tour-actions"><button type="button" className="text-button" disabled={saving} onClick={()=>void finish()}>{t('Skip for now','تخطَّ الآن')}</button><div className="button-row">{index>0&&<button type="button" className="secondary small" disabled={saving} onClick={()=>setIndex(i=>i-1)}>{ar?<ArrowRight size={15}/>:<ArrowLeft size={15}/>} {t('Back','السابق')}</button>}<button type="button" ref={next} className="primary small" disabled={saving} onClick={()=>index===steps.length-1?void finish():setIndex(i=>i+1)}>{saving?t('Saving…','جارٍ الحفظ…'):index===steps.length-1?t('Let’s begin','لنبدأ'):t('Next','التالي')}{ar?<ArrowLeft size={15}/>:<ArrowRight size={15}/>}</button></div></div>
  </div>
 </div>
}
