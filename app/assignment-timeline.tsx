'use client';
import {useState} from 'react';
import {CalendarDays,ChevronLeft,ChevronRight} from 'lucide-react';
import {levels} from '../lib/core';
import {calendarDays,shiftMonth,groupByDue} from '../lib/timeline';

type Props={assignments:any[];students:any[];today:string;ar:boolean;onOpen:(assignment:any)=>void};
export default function AssignmentTimeline({assignments,students,today,ar,onOpen}:Props){
 const [month,setMonth]=useState(today.slice(0,7)),[selected,setSelected]=useState(today),[student,setStudent]=useState('all');
 const t=(en:string,arabic:string)=>ar?arabic:en;
 const locale=ar?'ar':'en';
 const date=(day:string)=>new Date(day+'T12:00:00Z');
 const format=(day:string,options:Intl.DateTimeFormatOptions)=>date(day).toLocaleDateString(locale,{...options,timeZone:'UTC'});
 const filtered=assignments.filter(a=>a.status!=='merged'&&(student==='all'||a.student===student));
 const grouped=groupByDue(filtered);
 const days=calendarDays(month);
 const dayTasks=grouped.get(selected)||[];
 const monthTasks=filtered.filter(a=>a.due?.startsWith(month));
 const name=(a:any)=>students.find(s=>s.id===a.student)?.name||t('Student','طالب');
 const level=(a:any)=>(ar?['حفظ جديد','التعلّم','التدريب','الثقة','الإتقان']:['New memorization','Learning','Practicing','Confident','Strong'])[levels.indexOf(a.level)];
 const state=(a:any)=>a.status==='approved'?t('Completed','مكتملة'):a.status==='submitted'?t('Awaiting review','بانتظار المراجعة'):a.due<today?t('Overdue','متأخرة'):a.status==='retry'?t('Try again','حاول مجددًا'):t('Scheduled','مجدولة');
 const tone=(a:any)=>a.status==='approved'?'complete':a.status==='submitted'?'submitted':a.due<today?'overdue':'scheduled';
 function navigate(next:string,day=next+'-01'){setMonth(next);setSelected(day)}
 return <section className="assignment-timeline" aria-label={t('Assignment timeline','الجدول الزمني للمهام')}>
  <div className="timeline-toolbar" data-tour="timeline">
   <label>{t('Student','الطالب')}<select value={student} onChange={e=>setStudent(e.target.value)}><option value="all">{t('All students','كل الطلاب')}</option>{students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
   <label>{t('Go to date','الانتقال إلى تاريخ')}<input type="date" value={selected} onChange={e=>{if(/^\d{4}-\d{2}-\d{2}$/.test(e.target.value))navigate(e.target.value.slice(0,7),e.target.value)}}/></label>
   <button type="button" className="secondary small" onClick={()=>navigate(today.slice(0,7),today)}>{t('Today','اليوم')}</button>
  </div>
  <div className="timeline-calendar panel">
   <div className="timeline-month-nav"><button type="button" className="secondary small" aria-label={t('Previous month','الشهر السابق')} onClick={()=>navigate(shiftMonth(month,-1))}>{ar?<ChevronRight size={18}/>:<ChevronLeft size={18}/>}</button><div aria-live="polite"><h2>{format(month+'-01',{month:'long',year:'numeric'})}</h2><small>{monthTasks.length} {t('assignments this month','مهمة هذا الشهر')}</small></div><button type="button" className="secondary small" aria-label={t('Next month','الشهر التالي')} onClick={()=>navigate(shiftMonth(month,1))}>{ar?<ChevronLeft size={18}/>:<ChevronRight size={18}/>}</button></div>
   <div className="timeline-legend"><span className="scheduled">{t('Scheduled','مجدولة')}</span><span className="overdue">{t('Overdue','متأخرة')}</span><span className="submitted">{t('Awaiting review','بانتظار المراجعة')}</span><span className="complete">{t('Completed','مكتملة')}</span></div>
   <div className="timeline-grid-scroll" tabIndex={0} aria-label={t('Monthly calendar','التقويم الشهري')}><div className="timeline-grid">
    {Array.from({length:7},(_,i)=><div className="timeline-weekday" key={i}>{format('2026-11-'+String(1+i).padStart(2,'0'),{weekday:'short'})}</div>)}
    {days.map(day=>{const tasks=grouped.get(day)||[];return <button type="button" key={day} className={'timeline-day'+(!day.startsWith(month)?' outside':'')+(day===today?' today':'')+(day===selected?' selected':'')} aria-pressed={day===selected} aria-current={day===today?'date':undefined} aria-label={format(day,{dateStyle:'full'})+' · '+tasks.length+' '+t('assignments','مهمة')} onClick={()=>navigate(day.slice(0,7),day)}><span className="timeline-day-number">{format(day,{day:'numeric'})}</span><span className="timeline-mobile-count" aria-hidden="true">{tasks.length>0&&<span className={tone(tasks[0])}>{tasks.length}</span>}</span><span className="timeline-day-events">{tasks.slice(0,2).map(a=><span className={'timeline-mini '+tone(a)} key={a.id}><b>{name(a)}</b><span>{a.payload.title}</span></span>)}{tasks.length>2&&<small>+{tasks.length-2} {t('more','أخرى')}</small>}</span></button>})}
   </div></div>
  </div>
  <section className="timeline-agenda panel" aria-live="polite"><div className="section-heading"><h2><CalendarDays size={20}/> {format(selected,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</h2><span>{dayTasks.length} {t('assignments','مهمة')}</span></div>
   {dayTasks.length?<div className="timeline-task-list">{dayTasks.map(a=><button type="button" className={'timeline-task '+tone(a)} key={a.id} onClick={()=>onOpen(a)}><span><small>{name(a)} · {level(a)}</small><b>{a.payload.title}</b>{a.payload.completedInPerson&&<small>{t('Completed in person','أُنجزت حضوريًا')}</small>}</span><span className="timeline-task-state">{state(a)} {ar?<ChevronLeft size={16}/>:<ChevronRight size={16}/>}</span></button>)}</div>:<p className="timeline-empty">{t('No assignments for this date. Choose another day or student.','لا توجد مهام في هذا التاريخ. اختر يومًا أو طالبًا آخر.')}</p>}
  </section>
 </section>
}
