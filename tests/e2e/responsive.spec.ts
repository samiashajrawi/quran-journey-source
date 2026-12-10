import {test,expect,apiLogin} from './fixtures';
const widths=[320,360,390,430,768,820,1024,1280,1440];
for(const role of ['parent','teacher','student'] as const)for(const ar of [false,true])test(`${role} ${ar?'Arabic':'English'}: primary views fit all responsive widths`,async({page})=>{
 test.setTimeout(120_000);await apiLogin(page.request,role);await page.goto('/');
 await expect(page.locator('.user-menu-trigger')).toBeVisible();
 if(ar)await page.getByRole('button',{name:'العربية',exact:true}).click();
 // Navigate at desktop width, then measure each view at every breakpoint.
 // Trail mode intentionally moves navigation into its mobile menu.
 const views=role==='student'?['home','assignments','games','people','progress','help']:['home','assignments','timeline','people','teachers','progress','help',...(role==='teacher'?['profile']:[])];
 for(const id of views){
  await page.setViewportSize({width:1440,height:900});
  const names:Record<string,string>={home:ar?'نظرة عامة':'Overview',assignments:ar?'المهام':'Assignments',games:ar?'الألعاب':'Games',timeline:ar?'الجدول الزمني':'Timeline',people:role==='parent'?(ar?'عائلتي':'My family'):role==='teacher'?(ar?'طلابي':'My students'):(ar?'معلموني':'My teachers'),teachers:ar?'ابحث عن معلم':'Find a teacher',progress:ar?'التقدم والمكافآت':'Progress & rewards',help:ar?'المساعدة':'Help',profile:ar?'ملف المعلم':'Teacher profile'};
  await page.locator('.sidebar nav').getByRole('button',{name:new RegExp('^'+names[id])}).click();
  await expect(page.locator('.sidebar nav button.active')).toContainText(names[id]);
  for(const width of widths){await page.setViewportSize({width,height:850});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),{message:`${role}/${id}/${ar?'ar':'en'}/${width}: horizontal page overflow`}).toBe(true);for(const selector of ['.timeline-grid-scroll','.surah-table-wrap','.tabs'])for(const el of await page.locator(selector).all())expect(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1),`${selector} must reflow`).toBe(true)}
 }
});
