export const levels=['memorize','learning','practicing','confident','strong'];
export const points:Record<string,number>={memorize:10,learning:20,practicing:25,confident:30,strong:40};
export function nextDue(level:string,now=new Date()){const d=new Date(now);if(level==='strong'){const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+1);const end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,end));}else d.setUTCDate(d.getUTCDate()+({learning:1,practicing:7,confident:14}[level]||1));return d.toISOString().slice(0,10)}
export function canAdvance(from:string,to:string){const a=levels.indexOf(from),b=levels.indexOf(to);return a>=0&&b>=1&&(from==='memorize'?b===1:b===a||b===a+1)}
export const today=()=>new Date().toISOString().slice(0,10);
