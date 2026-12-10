import {useId} from 'react';
export default function CoinStack({size,className=''}:{size?:number;className?:string}){
 const id=useId().replaceAll(':','');
 return <svg className={'coin-stack '+className} width={size||32} height={size||28} viewBox="0 0 48 42" aria-hidden="true" focusable="false">
  <defs><linearGradient id={id+'-edge'} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#b66b09"/><stop offset=".28" stopColor="#ffcc46"/><stop offset=".65" stopColor="#e99b0d"/><stop offset="1" stopColor="#af6206"/></linearGradient><linearGradient id={id+'-top'} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff1a1"/><stop offset="1" stopColor="#f4ba28"/></linearGradient></defs>
  <ellipse cx="24" cy="38" rx="22" ry="3" fill="#6f410d" opacity=".15"/>
  {[{x:14,y:32,n:3},{x:33,y:31,n:5}].map(({x,y,n})=><g key={x}>{Array.from({length:n},(_,i)=>{const cy=y-i*5;return <g key={i}><path d={`M${x-11} ${cy-3}v5c0 3 22 3 22 0v-5`} fill={`url(#${id}-edge)`} stroke="#b47c14" strokeWidth=".7"/><ellipse cx={x} cy={cy-3} rx="11" ry="4" fill={`url(#${id}-top)`} stroke="#b47c14" strokeWidth=".7"/><path d={`M${x-7} ${cy}v3m4-2v3m5-2v3m5-3v3`} stroke="#fff0a0" strokeWidth=".8" opacity=".75"/></g>})}<ellipse cx={x} cy={y-(n-1)*5-3} rx="7" ry="2" fill="none" stroke="#d49516" strokeWidth=".8"/></g>)}
  <path d="M7 6l1.3 3.7L12 11l-3.7 1.3L7 16l-1.3-3.7L2 11l3.7-1.3zM43 1l.8 2.2L46 4l-2.2.8L43 7l-.8-2.2L40 4l2.2-.8z" fill="#f6bd32"/>
 </svg>
}
