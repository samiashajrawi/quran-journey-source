// The selected child is a view preference, never an authentication credential.
// Keep it per tab; the server rechecks the signed-in parent's ownership on every request.
const key='qj-preview-student';
let selected:string|null=null;
export function getPreviewStudent(){
 try{if(typeof sessionStorage!=='undefined')selected=sessionStorage.getItem(key)}catch{}
 return selected;
}
export function setPreviewStudent(student:string|null){
 selected=student;
 try{if(typeof sessionStorage!=='undefined'){if(student)sessionStorage.setItem(key,student);else sessionStorage.removeItem(key)}}catch{}
}
export function apiFetch(input:string,init:RequestInit={}){
 if(!input.startsWith('/api/')||/^\/api\/(account|student)(?:\?|$)/.test(input))return globalThis.fetch(input,init);
 const headers=new Headers(init.headers);
 // Explicitly empty means the normal account view, ignoring an old preview cookie.
 headers.set('X-QJ-Preview-Student',getPreviewStudent()||'');
 return globalThis.fetch(input,{...init,headers,cache:'no-store',credentials:'same-origin'});
}
