import {test,expect,loginStudent,navigateStudent} from './fixtures';
for(const ar of [false,true])test(`${ar?'Arabic':'English'}: not enough coins encourages Quran practice and opens assignments`,async({page,isMobile})=>{
 // Stub only a depleted wallet; login, memorization and assignment navigation
 // still use the real local API. Paid start requests must never be sent.
 let starts=0;await page.route('**/api/games',async route=>{const req=route.request();if(req.method()==='GET'){const response=await route.fetch();const data=await response.json();await route.fulfill({response,json:{...data,balance:0,dailyFree:false}})}else{starts++;await route.continue()}});
 await loginStudent(page,ar);await navigateStudent(page,'games',ar);
 const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:ar?'مرسم الألوان':'Coloring Studio',exact:true})});await card.getByRole('button').click();
 const dialog=page.getByRole('dialog',{name:ar?'مغامرتك التالية بانتظارك!':'Your next adventure is waiting!',exact:true});
 await expect(dialog).toBeVisible();await expect(dialog).toContainText(ar?'يعتمد ولي أمرك أو معلمك':'parent or teacher');expect(starts).toBe(0);
 if(isMobile){const r=await dialog.boundingBox();const viewport=page.viewportSize()!;expect(r!.x).toBeGreaterThanOrEqual(0);expect(r!.x+r!.width).toBeLessThanOrEqual(viewport.width);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)}
 await dialog.getByRole('button',{name:ar?'اذهب إلى المهام':'Go to assignments',exact:true}).click();await expect(dialog).toHaveCount(0);await expect(page.getByRole('heading',{name:ar?'خطوة تدريب كل يوم':'A little practice, every day',exact:true})).toBeVisible();
});
