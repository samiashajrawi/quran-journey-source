import {test,expect,loginStudent,navigateStudent} from './fixtures';
for(const ar of [false,true])test(`${ar?'Arabic':'English'}: coloring saves, resumes and keeps a printable scene`,async({page,isMobile})=>{
 await loginStudent(page,ar);await navigateStudent(page,'games',ar);
 const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:ar?'مرسم الألوان':'Coloring Studio',exact:true})});
 await card.getByRole('button').click();await page.getByLabel(ar?'اختر رسمتك الأولى':'Choose your first artwork',{exact:true}).selectOption('garden');await page.getByRole('button',{name:ar?'لنلعب':'Let’s play',exact:true}).click();
 const studio=page.getByRole('region',{name:ar?'مرسم الألوان':'Coloring Studio',exact:true});
 if(isMobile)await studio.getByRole('button',{name:ar?'الألوان والأدوات':'Colors & tools',exact:true}).click();
 await studio.getByRole('button',{name:ar?'أصفر':'Sunshine',exact:true}).click();
 await studio.getByRole('button',{name:ar?'الشمس':'Sun',exact:true}).click();
 await expect(studio.getByRole('button',{name:ar?'الشمس':'Sun',exact:true})).toHaveAttribute('fill','#ffd45b');
 await studio.getByRole('button',{name:isMobile?(ar?'التراجع عن آخر لون':'Undo last color'):(ar?'تراجع':'Undo'),exact:true}).click();
 await expect(studio.getByRole('button',{name:ar?'الشمس':'Sun',exact:true})).toHaveAttribute('fill','#ffffff');
 await studio.getByRole('button',{name:ar?'الشمس':'Sun',exact:true}).click();
 await studio.getByRole('button',{name:isMobile?(ar?'حفظ':'Save'):(ar?'حفظ رسمتي':'Save my artwork'),exact:true}).click();
 await expect(studio.getByRole('status')).toContainText(ar?'حُفظ في حسابك':'Saved to your account');
 const data=await (await page.request.get('/api/games')).json();
 const saved=data.sessions.find((s:{game:string})=>s.game==='coloring');expect(saved.coloring.paintings.garden.sun).toBe('#ffd45b');expect(data.balance).toBe(95);expect(data.diamonds).toBe(250);
 // The printable canvas is separate from navigation and has no game controls.
 await expect(page.locator('.qj-color-print svg')).toHaveCount(1);await expect(page.locator('.qj-color-print button')).toHaveCount(0);
 await page.reload();await navigateStudent(page,'games',ar);await card.getByRole('button').click();await page.getByRole('button',{name:ar?'متابعة الجولة':'Resume round',exact:true}).click();
 await expect(studio.getByRole('button',{name:ar?'الشمس':'Sun',exact:true})).toHaveAttribute('fill','#ffd45b');
 expect((await (await page.request.get('/api/games')).json()).balance).toBe(95);
});
