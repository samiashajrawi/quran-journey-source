'use client';
import type {ReactNode} from 'react';
import {useLayoutEffect,useRef,useState} from 'react';

// Path centerlines in image percentages, traced from each destination downhill.
const paths:Record<string,number[][]>={
 forest:[[73,26],[57,29],[36,33],[47,37],[65,40],[71,45],[55,51],[40,58],[37,65],[49,73],[55,84],[50,100]],
 ocean:[[73,21],[64,24],[78,28],[65,31],[42,35],[39,39],[58,44],[67,49],[59,54],[37,60],[31,65],[41,71],[57,77],[61,86],[52,100]],
 sweets:[[69,16],[67,19],[54,21],[72,25],[62,29],[35,32],[20,36],[40,40],[63,44],[65,50],[39,56],[29,64],[41,71],[57,79],[62,90],[53,100]],
 clouds:[[68,19],[75,23],[55,26],[38,30],[55,35],[65,40],[46,45],[27,50],[27,55],[44,61],[59,67],[55,73],[40,81],[34,90],[46,100]],
};
function pathX(path:number[][],y:number){
 const end=path.findIndex(p=>p[1]>=y);
 if(end<=0)return path[end===0?0:path.length-1][0];
 const [x1,y1]=path[end-1],[x2,y2]=path[end];
 return x1+(x2-x1)*(y-y1)/(y2-y1);
}

export default function PaintedTrail({overlay,scene,steps,current,today,glow,ar,onOpen,describe,blocked}:{overlay?:ReactNode,scene:string,steps:any[],current?:string,today:string,glow:number,ar:boolean,onOpen:(a:any)=>void,describe:(a:any)=>string,blocked:(a:any)=>boolean}){
 const viewport=useRef<HTMLDivElement>(null);
 const [height,setHeight]=useState(0),[width,setWidth]=useState(0),[offset,setOffset]=useState(0);
 // Cover preserves the artwork proportions; only the outer scenery is cropped.
 const imageWidth=Math.max(width,height*2/3);
 const screenX=(x:number)=>width?((x/100*imageWidth-(imageWidth-width)/2)/width*100):x;
 const path=paths[scene]||paths.forest,gate=path[0][1];
 const bottom=91,gateStop=gate+8;
 const pathHeight=(bottom-gateStop)*height/100;
 const intervals=Math.max(0,steps.length-1);
 const gap=Math.max(65,height*.14,intervals?pathHeight/intervals:0);
 const extra=Math.max(0,intervals*gap-pathHeight);
 const currentIndex=steps.findIndex(a=>a.id===current);
 useLayoutEffect(()=>{const el=viewport.current;if(!el)return;const resize=()=>{setHeight(el.clientHeight);setWidth(el.clientWidth)};resize();const observer=new ResizeObserver(resize);observer.observe(el);return()=>observer.disconnect()},[]);
 useLayoutEffect(()=>{const el=viewport.current;if(!el||!height)return;el.scrollTop=Math.max(0,extra-Math.max(0,currentIndex)*gap+pathHeight/2);setOffset(el.scrollTop)},[height,extra,gap,pathHeight,currentIndex,scene]);
 return <div className="painted-trail"><div className="trail-scene-progress" data-tour="student-journey">{overlay}</div>
 <div className="painted-scroll painted-follow-path" style={{backgroundImage:`url(/trails/${scene}.webp)`}} ref={viewport} onScroll={e=>setOffset(e.currentTarget.scrollTop)} tabIndex={0} role="region" aria-label={ar?'مسار المهام':'Scrollable assignment trail'} dir="ltr">
 <div className="painted-sticky" style={{height}}>
 <div className="painted-light" aria-hidden="true" style={{opacity:glow}}/>
 <div className="painted-path-window" style={{clipPath:`inset(${gate}% 0 0)`}}>
 {height>0&&steps.map((a,i)=>{const y=bottom+100*(extra-i*gap-Math.max(0,Math.min(offset,extra)))/height;
 if(y>104)return null;
 const due=['assigned','retry'].includes(a.status)&&a.due<=today&&!blocked(a);
 const description=describe(a)+(due&&a.due===today?(ar?' · مستحقة اليوم':' · Due today'):'');
 return <button type="button" key={a.id} className={'painted-stop'+(a.id===current?' current':'')+(due?' due-star':'')+(a.status==='approved'?' earned':a.status==='submitted'||a.status==='retry'||a.payload.attempts?.length?' in-progress':' upcoming')} style={{left:screenX(pathX(path,y))+'%',top:y+'%'}} aria-label={a.payload.title+' — '+description} title={a.payload.title+' — '+description} onClick={()=>onOpen(a)}><svg className="trail-gem" viewBox="0 0 100 100" aria-hidden="true"><path className="trail-gem-rim" d="M50 6 64 35 96 40 73 62 79 94 50 79 21 94 27 62 4 40 36 35Z"/><path fill="var(--gem-light)" d="M50 6 36 35 50 51Z M4 40 27 62 50 51Z M21 94 50 79 50 51Z M79 94 73 62 50 51Z M96 40 64 35 50 51Z"/><path fill="var(--gem-shadow)" d="M50 6 64 35 50 51Z M96 40 73 62 50 51Z M79 94 50 79 50 51Z M21 94 27 62 50 51Z M4 40 36 35 50 51Z"/><path className="trail-gem-edge" d="M50 6 64 35 96 40 73 62 79 94 50 79 21 94 27 62 4 40 36 35Z"/></svg>{blocked(a)&&<span className="trail-star-lock" aria-hidden="true">🔒</span>}</button>})}
 </div></div><div aria-hidden="true" style={{height:extra}}/>
 </div>
 {!steps.length&&<p>{ar?'ستظهر مهمتك الأولى على الطريق.':'Your first assignment will appear on the path.'}</p>}
 </div>
}
