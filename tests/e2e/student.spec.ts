import {test,expect,loginStudent,accountMenu,navigateStudent} from './fixtures';
for(const ar of [false,true]){
 const language=ar?'Arabic':'English';
 test(`${language}: login, account menu, settings and logout`,async({page})=>{
  await loginStudent(page,ar);
  let menu=await accountMenu(page,ar);
  await menu.getByRole('menuitem',{name:ar?'الإعدادات':'Settings',exact:true}).click();
  await expect(page.getByRole('heading',{name:ar?'إعدادات الحساب':'Account settings',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  menu=await accountMenu(page,ar);
  await menu.getByRole('menuitem',{name:ar?'دخول الطالب':'Student sign in',exact:true}).click();
  await expect(page.getByRole('heading',{name:ar?'أهلًا بالمتعلّم الصغير':'Welcome, young learner',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await accountMenu(page,ar);await page.keyboard.press('Escape');await expect(page.getByRole('menu')).toHaveCount(0);
  menu=await accountMenu(page,ar);await menu.getByRole('menuitem',{name:ar?'تسجيل الخروج':'Log out',exact:true}).click();
  await expect(page.getByRole('button',{name:ar?'دخول الطالب':'Student sign in',exact:true})).toBeVisible();
  expect((await (await page.request.get('/api/data')).json()).user).toBeNull();
 });
 test(`${language}: Trail is centered, Games stays on the right and games save results`,async({page,isMobile})=>{
  await loginStudent(page,ar);
  if(isMobile){
   const nav=page.getByRole('navigation',{name:ar?'قائمة الطالب':'Student menu',exact:true});
   const bounds=await nav.evaluate(nav=>{const r=nav.getBoundingClientRect();const buttons=[...nav.querySelectorAll('button')];const trail=buttons[2].getBoundingClientRect();return {navCenter:r.x+r.width/2,trailCenter:trail.x+trail.width/2,trailIcon:Number(buttons[2].querySelector('svg')!.getAttribute('width')),gamesIcon:Number(buttons[4].querySelector('svg')!.getAttribute('width')),gamesX:buttons[4].getBoundingClientRect().x,otherX:buttons[3].getBoundingClientRect().x}});
   expect(Math.abs(bounds.navCenter-bounds.trailCenter)).toBeLessThan(1);expect(bounds.trailIcon).toBeGreaterThan(bounds.gamesIcon);expect(bounds.gamesX).toBeGreaterThan(bounds.otherX);
  }
  await navigateStudent(page,'games',ar);
  await expect(page.getByRole('heading',{name:ar?'جزيرة الألعاب':'Games Island',exact:true})).toBeVisible();
  const game=page.getByRole('article').filter({has:page.getByRole('heading',{name:ar?'اكتشف الآية الناقصة':'Find the Missing Ayah',exact:true})});
  await game.getByRole('button').click();await page.getByRole('button',{name:ar?'لنلعب':'Let’s play',exact:true}).click();
  for(let i=0;i<5;i++){const answers=page.getByRole('group',{name:ar?'اختر الإجابة':'Choose an answer',exact:true});await answers.getByRole('button').first().click();await page.getByRole('button',{name:i===4?(ar?'عرض نتيجتي':'See my result'):(ar?'التالي':'Next'),exact:true}).click();}
  await expect(page.getByRole('heading',{name:ar?'اكتسبت معرفة جديدة!':'A little more knowledge!',exact:true})).toBeVisible();
  const state=await (await page.request.get('/api/games')).json();expect(state.best.some((b:{game:string})=>b.game==='missing')).toBe(true);expect(state.balance).toBe(100);expect(state.diamonds).toBe(250);
  await page.getByRole('button',{name:ar?'تدرّب مجددًا · مجانًا':'Practice again · free',exact:true}).click();await expect(page.getByRole('heading',{name:ar?'ما الآية الناقصة؟':'Which ayah belongs in the gap?',exact:true})).toBeVisible();expect((await (await page.request.get('/api/games')).json()).balance).toBe(100);
 });
}
test('student submits a future-due assignment; text persists after reload',async({page})=>{
 await loginStudent(page);await navigateStudent(page,'assignments');
 await page.getByRole('button',{name:/E2E Recite Al-Falaq/}).click();
 await page.getByLabel('Your written answer',{exact:true}).fill('I practiced my assigned ayahs today.');
 await page.getByRole('button',{name:'Send my practice',exact:true}).click();
 await expect(page.getByRole('dialog')).toHaveCount(0);await page.reload();
 const data=await (await page.request.get('/api/data')).json();const task=data.assignments.find((a:{id:string})=>a.id==='e2e-practice');expect(task.status).toBe('submitted');expect(task.payload.attempts.at(-1).text).toBe('I practiced my assigned ayahs today.');
});
test('an overdue assignment remains open for submission',async({page})=>{
 await loginStudent(page);await navigateStudent(page,'assignments');await page.getByRole('button',{name:/E2E Overdue Review/}).click();await expect(page.getByLabel('Your written answer',{exact:true})).toBeVisible();await page.getByLabel('Your written answer',{exact:true}).fill('Completed my overdue review.');await page.getByRole('button',{name:'Send my practice',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);const data=await (await page.request.get('/api/data')).json();expect(data.assignments.find((a:{id:string})=>a.id==='e2e-overdue').status).toBe('submitted');
});
