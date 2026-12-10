// Use UTC calendar dates so navigation never shifts a day with time zones or DST.
export function shiftMonth(month:string,offset:number){
 const [year,value]=month.split('-').map(Number);
 return new Date(Date.UTC(year,value-1+offset,1)).toISOString().slice(0,7);
}
export function calendarDays(month:string){
 const [year,value]=month.split('-').map(Number);
 const first=new Date(Date.UTC(year,value-1,1));
 const start=new Date(first);start.setUTCDate(1-first.getUTCDay());
 const count=new Date(Date.UTC(year,value,0)).getUTCDate();
 const cells=Math.ceil((first.getUTCDay()+count)/7)*7;
 return Array.from({length:cells},(_,i)=>{const d=new Date(start);d.setUTCDate(start.getUTCDate()+i);return d.toISOString().slice(0,10)});
}
export function groupByDue<T extends {due:string;id:string}>(assignments:T[]){
 const groups=new Map<string,T[]>();
 for(const assignment of assignments){const list=groups.get(assignment.due)||[];list.push(assignment);groups.set(assignment.due,list)}
 for(const list of groups.values())list.sort((a,b)=>a.id.localeCompare(b.id));
 return groups;
}
