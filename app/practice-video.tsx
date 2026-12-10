'use client';
import {useRef,useState} from 'react';
export default function PracticeVideo({video,ar}:{video:{title:string,url:string},ar:boolean}){
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const [open,setOpen]=useState(false);
 const id=/^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/.exec(video.url)?.[1];
 if(!id)return <span>{video.title}</span>;
 return <><button ref={trigger} type="button" className="text-button" onClick={()=>{dialog.current?.showModal();setOpen(true)}}>▶ {video.title}</button><dialog ref={dialog} className="practice-player" aria-label={video.title} onClose={()=>{setOpen(false);trigger.current?.focus()}}><header><strong>{video.title}</strong><button type="button" className="secondary small" autoFocus onClick={()=>dialog.current?.close()}>{ar?'إغلاق':'Close'}</button></header>{open&&<iframe src={'https://www.youtube-nocookie.com/embed/'+id} title={video.title} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>}<a className="text-button" href={video.url} target="_blank" rel="noreferrer">{ar?'فتح في يوتيوب':'Open on YouTube'} ↗</a></dialog></>
}
