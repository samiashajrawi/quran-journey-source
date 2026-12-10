'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {Settings,LogIn,LogOut,Pencil,ArrowLeft} from 'lucide-react';
type Props={name:string;avatar?:string;ar:boolean;busy?:boolean;onSettings:()=>void;onStudentLogin:()=>void;onLogout:()=>void;onAvatar?:()=>void;onExitPreview?:()=>void};
export default function UserMenu({name,avatar,ar,busy,onSettings,onStudentLogin,onLogout,onAvatar,onExitPreview}:Props){
 const [open,setOpen]=useState(false),container=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),focusLast=useRef(false),id=useId();
 const t=(en:string,arabic:string)=>ar?arabic:en;
 useEffect(()=>{if(!open)return;const dismiss=(e:PointerEvent)=>{if(!container.current?.contains(e.target as Node))setOpen(false)};// Touch browsers can blur a menu item before its click. Close on a new outside focus target, not a null blur target.
 const focusMoved=(e:FocusEvent)=>{if(!container.current?.contains(e.target as Node))setOpen(false)};document.addEventListener('pointerdown',dismiss);document.addEventListener('focusin',focusMoved);const items=container.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');(focusLast.current?items?.[items.length-1]:items?.[0])?.focus();return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('focusin',focusMoved)}},[open]);
 function choose(action:()=>void){setOpen(false);trigger.current?.focus();action()}
 return <div className="user-menu" ref={container} dir={ar?'rtl':'ltr'} onKeyDown={e=>{if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();setOpen(false);trigger.current?.focus()}if(!open)return;const items=Array.from(container.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')||[]);const current=items.indexOf(document.activeElement as HTMLButtonElement);let next=-1;if(e.key==='ArrowDown')next=(current+1)%items.length;if(e.key==='ArrowUp')next=(current-1+items.length)%items.length;if(e.key==='Home')next=0;if(e.key==='End')next=items.length-1;if(next>=0){e.preventDefault();items[next]?.focus()}}}>
  <button type="button" ref={trigger} className="user-menu-trigger" aria-label={t('Open account menu for ','فتح قائمة حساب ')+name} aria-haspopup="menu" aria-expanded={open} aria-controls={open?id:undefined} onClick={()=>{focusLast.current=false;setOpen(!open)}} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();focusLast.current=e.key==='ArrowUp';setOpen(true)}}}><span aria-hidden="true">{avatar||name.slice(0,1)}</span></button>
  {open&&<div className="user-menu-popover" id={id} role="menu" aria-label={t('Account menu','قائمة الحساب')}><div className="user-menu-name">{name}</div>
   <button type="button" role="menuitem" disabled={busy} onClick={()=>choose(onSettings)}><Settings size={17}/>{t('Settings','الإعدادات')}</button>
   <button type="button" role="menuitem" disabled={busy} onClick={()=>choose(onStudentLogin)}><LogIn size={17}/>{t('Student sign in','دخول الطالب')}</button>
   {onAvatar&&<button type="button" role="menuitem" disabled={busy} onClick={()=>choose(onAvatar)}><Pencil size={17}/>{t('Change avatar','تغيير الشخصية')}</button>}
   {onExitPreview&&<button type="button" role="menuitem" disabled={busy} onClick={()=>choose(onExitPreview)}><ArrowLeft size={17}/>{t('Back to parent view','العودة لحساب ولي الأمر')}</button>}
   <div className="user-menu-divider" role="separator"/><button type="button" role="menuitem" className="user-menu-logout" disabled={busy} onClick={()=>choose(onLogout)}><LogOut size={17}/>{t('Log out','تسجيل الخروج')}</button>
  </div>}
 </div>
}
