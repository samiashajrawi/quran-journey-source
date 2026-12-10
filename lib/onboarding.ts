export type TourStep={page:string;target:string;icon:string;title:[string,string];body:[string,string]};
const step=(page:string,target:string,icon:string,title:[string,string],body:[string,string]):TourStep=>({page,target,icon,title,body});
export function onboardingSteps(role:string):TourStep[]{
 if(role==='student')return [
  step('home','[data-tour="student-journey"]','🌟',['Your Quran adventure starts here','هنا تبدأ رحلتك مع القرآن'],['Your home shows your learning journey. Open a task to see what to practice. Every approved ayah adds a diamond to your journey.','تعرض صفحتك الرئيسية رحلة تعلّمك. افتح مهمة لتعرف ما ستتدرّب عليه. كل آية معتمدة تضيف ماسة إلى رحلتك.']),
  step('assignments','[data-tour="page-assignments"]','🎙️',['Practice, then share your work','تدرّب ثم أرسل عملك'],['Open an assignment, read the instructions and use any attached practice videos. Send a written answer, a voice recording or a video. Your parent or teacher will review it and help you improve.','افتح المهمة واقرأ التعليمات واستفد من مقاطع التدريب المرفقة. أرسل إجابة مكتوبة أو تسجيلًا صوتيًا أو فيديو. يراجع ولي أمرك أو معلمك عملك ويساعدك على التحسّن.']),
  step('progress','[data-tour="page-progress"]','🏅',['Celebrate your progress','احتفل بتقدّمك'],['Approved work earns coins and rewards. Keep returning to your review tasks to make your memorization stronger. Need this tour again? You can replay it from Help.','تكسب العملات والمكافآت عندما يُعتمد عملك. واصل المراجعة لتثبيت حفظك. يمكنك إعادة هذه الجولة من صفحة المساعدة.']),
 ];
 if(role==='teacher')return [
  step('profile','[data-tour="teacher-profile"]','📜',['Start with your teaching profile','ابدأ بملفك التعليمي'],['Introduce yourself and upload your Quran recitation and teaching qualifications. An admin reviews them before your profile is available to parents.','عرّف بنفسك وأرفق مؤهلات التلاوة وتعليم القرآن. يراجعها المشرف قبل إتاحة ملفك لأولياء الأمور.']),
  step('people','[data-tour="page-people"]','🤝',['Connect with your students','تواصل مع طلابك'],['After verification, parents can select you and send connection requests. Accept them here to work with their children. Your students and their progress will appear on this page.','بعد التوثيق، يمكن لأولياء الأمور اختيارك وإرسال طلبات ارتباط. اقبلها هنا للعمل مع أطفالهم. ستجد طلابك وتقدّمهم في هذه الصفحة.']),
  step('assignments','[data-tour="new-assignment"]','📖',['Set a clear assignment','أنشئ مهمة واضحة'],['Once connected to students, choose New assignment, select one or more learners, and set the surah, ayahs, level and instructions. Completed in person records work you personally checked without a student submission.','بعد الارتباط بالطلاب، اختر مهمة جديدة وحدّد طالبًا أو أكثر والسورة والآيات والمستوى والتعليمات. يسجّل خيار أُنجزت حضوريًا العمل الذي راجعته شخصيًا دون تسليم من الطالب.']),
  step('timeline','[data-tour="timeline"]','🗓️',['Plan and review their work','نظّم مهام طلابك وراجعها'],['Use the calendar to see due dates and filter by student. Open submitted work from Assignments, give feedback and approve it to award coins and schedule the next review.','استعرض المواعيد في التقويم وصفِّ حسب الطالب. افتح التسليمات من المهام، وقدّم الملاحظات واعتمد العمل لإضافة العملات وجدولة المراجعة التالية.']),
  step('help','[data-tour="help"]','💡',['Help is always here','المساعدة متاحة دائمًا'],['Find answers tailored to teachers and replay this tour whenever you need it. Let’s begin with your teaching profile.','تجد هنا إجابات خاصة بالمعلمين، ويمكنك إعادة هذه الجولة متى احتجت إليها. لنبدأ بملفك التعليمي.']),
 ];
 return [
  step('people','[data-tour="add-child"]','👨‍👩‍👧',['First, add your child','أولًا، أضف طفلك'],['Create a separate profile and username and password for each child. From their card, choose Star Trail, Quran Quest or Classic View, and preview what they see.','أنشئ ملفًا واسم مستخدم وكلمة مرور لكل طفل. من بطاقته، اختر طريق النجوم أو مغامرة القرآن أو العرض الكلاسيكي، وعاين واجهته.']),
  step('teachers','[data-tour="page-teachers"]','🤝',['Choose a teacher — or guide them yourself','اختر معلمًا أو علّم طفلك بنفسك'],['Browse verified teachers and their certificates, then request a connection for your child. You can also create assignments and review your child’s work yourself.','تصفّح المعلمين الموثقين وشهاداتهم، ثم أرسل طلب ارتباط لطفلك. ويمكنك أيضًا إسناد المهام ومراجعة عمل طفلك بنفسك.']),
  step('assignments','[data-tour="new-assignment"]','📖',['Create their first assignment','أنشئ أول مهمة لطفلك'],['After adding a child, choose New assignment. Select the students, surah and ayahs, review level and due date. Add instructions and optional practice videos. If you personally checked the work already, select Completed in person.','بعد إضافة طفلك، اختر مهمة جديدة. حدّد الطلاب والسورة والآيات والمستوى والموعد، وأضف التعليمات ومقاطع التدريب الاختيارية. إذا راجعت العمل شخصيًا بالفعل، اختر أُنجزت حضوريًا.']),
  step('timeline','[data-tour="timeline"]','🗓️',['See the week ahead','شاهد المهام القادمة'],['See all your children’s scheduled tasks on the calendar. Filter by child, move between months or jump to a date. Select a day to open its assignments.','شاهد مهام أطفالك المجدولة على التقويم. صفِّ حسب الطفل، وتنقّل بين الشهور أو انتقل إلى تاريخ محدّد. اختر يومًا لفتح مهامه.']),
  step('assignments','[data-tour="page-assignments"]','✅',['Approve, encourage, repeat','راجع وشجّع وثبّت الحفظ'],['Open submitted work to give feedback or approve it. Approved work earns coins and schedules the next review: daily, weekly, every two weeks or monthly, based on the review level.','افتح العمل المُسلّم لتقديم الملاحظات أو اعتماده. يضيف الاعتماد العملات ويجدول المراجعة التالية يوميًا أو أسبوعيًا أو كل أسبوعين أو شهريًا بحسب المستوى.']),
  step('help','[data-tour="help"]','💡',['You can always come back','يمكنك العودة متى شئت'],['Help explains your family’s features and answers common questions. Use Replay guided tour to see these steps again. Ready? Let’s start with your family.','تشرح المساعدة مزايا حساب العائلة وتجيب عن الأسئلة الشائعة. اختر إعادة الجولة الإرشادية لرؤية هذه الخطوات مجددًا. هل أنت مستعد؟ لنبدأ بعائلتك.']),
 ];
}
export const onboardingStartPage=(role:string)=>role==='teacher'?'profile':role==='student'?'assignments':'people';

// A short cue keeps the phone tour readable without hiding the feature behind it.
// Full instructions remain available through “More detail”.
const summaries:Record<string,[string,string]>={
 'Your Quran adventure starts here':['Open a task to practice. Every approved ayah earns a diamond.','افتح مهمة للتدرّب. كل آية معتمدة تكسبك ماسة.'],
 'Practice, then share your work':['Open a task and share your practice for personal feedback.','افتح مهمة وأرسل تدريبك لتتلقى الملاحظات.'],
 'Celebrate your progress':['Approved assignments earn coins. Keep reviewing to strengthen your memorization.','المهام المعتمدة تكسبك العملات. واصل المراجعة لتثبيت الحفظ.'],
 'Start with your teaching profile':['Introduce yourself and upload your teaching qualifications for verification.','عرّف بنفسك وأرفق مؤهلاتك التعليمية للتوثيق.'],
 'Connect with your students':['Accept parent requests here to connect with their children.','اقبل طلبات أولياء الأمور هنا للارتباط بأطفالهم.'],
 'Set a clear assignment':['Choose students, a Quran passage, instructions and a due date.','اختر الطلاب والمقطع القرآني والتعليمات والموعد.'],
 'Plan and review their work':['Check due dates here. Review submissions from Assignments.','تابع المواعيد هنا، وراجع التسليمات من المهام.'],
 'Help is always here':['Find teacher FAQs here, or replay this tour.','تجد هنا أسئلة المعلمين الشائعة وإعادة الجولة.'],
 'First, add your child':['Create your child’s profile, then choose their learning view.','أنشئ ملف طفلك، ثم اختر واجهة تعلّمه.'],
 'Choose a teacher — or guide them yourself':['Find a verified teacher, or guide your child yourself.','اختر معلمًا موثقًا، أو علّم طفلك بنفسك.'],
 'Create their first assignment':['Choose your children, a Quran passage and a due date.','اختر أطفالك والمقطع القرآني وموعد التسليم.'],
 'See the week ahead':['Choose a date to see tasks. Filter by child.','اختر تاريخًا لعرض المهام، وصفِّ حسب الطفل.'],
 'Approve, encourage, repeat':['Review submitted practice. Approval earns coins and schedules the next review.','راجع التدريب المُسلّم. الاعتماد يضيف العملات ويجدول المراجعة التالية.'],
 'You can always come back':['Find family FAQs here, or replay this tour anytime.','تجد هنا أسئلة العائلة الشائعة وإعادة الجولة متى شئت.'],
};
export const onboardingSummary=(step:TourStep,ar:boolean)=>(summaries[step.title[0]]||step.body)[ar?1:0];
