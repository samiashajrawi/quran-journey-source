'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUp,ArrowDown,GripVertical} from 'lucide-react';
type Card={value:string;ar:string};
function AyahImage({text}:{text:string}){
 const [src,S]=useState(''),[cardWidth,W]=useState(560);const host=useRef<HTMLSpanElement>(null);
 useEffect(()=>{if(!host.current)return;const observer=new ResizeObserver(entries=>W(Math.max(160,Math.floor(entries[0].contentRect.width))));observer.observe(host.current);return()=>observer.disconnect()},[]);
 useEffect(()=>{let cancelled=false;async function draw(){await document.fonts.ready;const c=document.createElement('canvas'),ctx=c.getContext('2d');if(!ctx)return;
 const width=cardWidth,pad=18,fontSize=width<400?23:30,lineHeight=fontSize*2.3;ctx.font=`${fontSize}px "Noto Sans Arabic", serif`;const lines:string[]=[];let line='';for(const word of text.split(' ')){const next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>width-pad*2){lines.push(line);line=word}else line=next}if(line)lines.push(line);
 const height=Math.max(130,lines.length*lineHeight+pad*2);c.width=width*2;c.height=height*2;ctx.scale(2,2);ctx.fillStyle='#fff9e9';ctx.fillRect(0,0,width,height);ctx.strokeStyle='#d8b575';ctx.lineWidth=2;ctx.strokeRect(12,12,width-24,height-24);ctx.font=`${fontSize}px "Noto Sans Arabic", serif`;ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#243b55';lines.forEach((l,i)=>ctx.fillText(l,width/2,pad+lineHeight*(i+.5)));if(!cancelled)S(c.toDataURL('image/png'))}draw();return()=>{cancelled=true}},[text,cardWidth]);
 return <span ref={host} className="ayah-image-host">{src?<img className="ayah-card-image" src={src} alt={text} draggable={false}/>:<span className="ayah-card-loading" lang="ar" dir="rtl">{text}</span>}</span>
}
export default function AyahPuzzle({options,onChange,ar}:{options:Card[];onChange:(value:string)=>void;ar:boolean}){
 const [order,O]=useState(()=>options.map(o=>o.value)),[selected,S]=useState<string|null>(null),[over,H]=useState<string|null>(null),[message,M]=useState('');const drag=useRef<string|null>(null);
 const t=(en:string,arabic:string)=>ar?arabic:en;
 useEffect(()=>{onChange(order.join('|'))},[order,onChange]);
 function move(id:string,to:string){O(previous=>{const next=[...previous],a=next.indexOf(id),b=next.indexOf(to);if(a<0||b<0||a===b)return previous;next.splice(a,1);next.splice(b,0,id);return next});M(t('Card moved.','تم نقل البطاقة.'));S(null);H(null)}
 function tap(id:string){if(selected&&selected!==id)move(selected,id);else S(selected===id?null:id)}
 return <div className="ayah-puzzle">
  <p>{t('Arrange from top to bottom. Drag the grip, or tap a card then tap its new position. You can also use the arrows.','رتّب من الأعلى إلى الأسفل. اسحب المقبض، أو اضغط البطاقة ثم موضعها الجديد. يمكنك استخدام الأسهم أيضًا.')}</p>
  <div className="ayah-puzzle-direction">{t('Start here ↓','البداية هنا ↓')}</div>
  <ol className="ayah-puzzle-list" aria-label={t('Ayahs in your chosen order','الآيات حسب ترتيبك')}>
   {order.map((id,index)=>{const card=options.find(o=>o.value===id)!;return <li key={id} data-ayah-card={id} className={'ayah-tile'+(selected===id?' selected':'')+(over===id?' drop-target':'')} draggable onDragStart={e=>{drag.current=id;e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move'}} onDragOver={e=>{e.preventDefault();H(id)}} onDrop={e=>{e.preventDefault();if(drag.current)move(drag.current,id);drag.current=null}} onDragEnd={()=>{drag.current=null;H(null)}}>
    <span className="ayah-position" aria-hidden="true">{index+1}</span>
    <button type="button" className="ayah-grip" aria-label={t(`Drag card at position ${index+1}`,`اسحب البطاقة في الموضع ${index+1}`)} onPointerDown={e=>{drag.current=id;e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(drag.current!==id)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-ayah-card]')?.getAttribute('data-ayah-card');H(target||null)}} onPointerUp={e=>{const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-ayah-card]')?.getAttribute('data-ayah-card');if(drag.current&&target)move(drag.current,target);drag.current=null;H(null);e.currentTarget.releasePointerCapture(e.pointerId)}} onPointerCancel={()=>{drag.current=null;H(null)}}><GripVertical size={22}/></button>
    <button type="button" className="ayah-picture-button" aria-pressed={selected===id} onClick={()=>tap(id)}><AyahImage text={card.ar}/></button>
    <div className="ayah-move-buttons"><button type="button" disabled={index===0} aria-label={t(`Move card ${index+1} up`,`نقل البطاقة ${index+1} للأعلى`)} onClick={()=>move(id,order[index-1])}><ArrowUp size={18}/></button><button type="button" disabled={index===order.length-1} aria-label={t(`Move card ${index+1} down`,`نقل البطاقة ${index+1} للأسفل`)} onClick={()=>move(id,order[index+1])}><ArrowDown size={18}/></button></div>
   </li>})}
  </ol>
  <p role="status" className="sr-only">{message}</p>
  <small>{t('Quran text:','النص القرآني:')} <a href="https://tanzil.net" target="_blank" rel="noreferrer">Tanzil Project</a> · <a href="https://tanzil.net/docs/text_license" target="_blank" rel="noreferrer">CC BY 3.0</a></small>
 </div>
}
