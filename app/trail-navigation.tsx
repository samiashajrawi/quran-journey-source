'use client';
import {BookOpen,Award,Star,ClipboardList,Gamepad2} from 'lucide-react';
type Props={ar:boolean;page:string;onNavigate:(page:string)=>void};
export default function TrailNavigation({ar,page,onNavigate}:Props){
 const items=[
  {id:'help',Icon:BookOpen,en:'Help',ar:'المساعدة'},
  {id:'progress',Icon:Award,en:'Rewards',ar:'المكافآت'},
  {id:'home',Icon:Star,en:'Trail',ar:'المسار'},
  {id:'assignments',Icon:ClipboardList,en:'Tasks',ar:'المهام'},
  {id:'games',Icon:Gamepad2,en:'Games',ar:'الألعاب'},
 ];
 return <nav className="trail-bottom-nav" dir="ltr" aria-label={ar?'قائمة الطالب':'Student menu'}>{items.map(({id,Icon,en,ar:arabic})=><button type="button" key={id} dir={ar?'rtl':'ltr'} className={id==='home'?'trail-nav-primary':undefined} aria-current={page===id?'page':undefined} onClick={()=>onNavigate(id)}><span className="trail-nav-icon"><Icon size={id==='home'?32:22} fill={id==='home'?'#ffcf5a':'none'} aria-hidden="true"/></span><span>{ar?arabic:en}</span></button>)}</nav>
}
