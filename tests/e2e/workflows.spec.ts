import {test,expect,apiLogin} from './fixtures';
test('parent reviews a submission, awards credit once and schedules the next review',async({page,browser})=>{
 const student=await browser.newContext();await apiLogin(student.request,'student');
 const sent=await student.request.post('/api/data',{data:{action:'submit',id:'e2e-practice',text:'My practice is ready for review.',attachments:[]}});expect(sent.ok(),await sent.text()).toBeTruthy();await student.close();
 await apiLogin(page.request,'parent');await page.goto('/');
 await page.locator('.sidebar nav').getByRole('button',{name:/^Assignments/}).click();
 await page.getByRole('button',{name:/E2E Recite Al-Falaq/}).click();
 const approve=page.getByRole('button',{name:'Approve & schedule',exact:true});await expect(approve).toBeDisabled();
 await page.getByLabel('I personally read, listened to, or watched this submission.',{exact:true}).check();await approve.click();await expect(page.getByRole('dialog')).toHaveCount(0);
 const data=await (await page.request.get('/api/data')).json();const approved=data.assignments.find((a:{id:string})=>a.id==='e2e-practice');const next=data.assignments.filter((a:{payload:{previous?:string}})=>a.payload.previous==='e2e-practice');expect(approved.status).toBe('approved');expect(approved.payload.points).toBe(10);expect(next).toHaveLength(1);expect(next[0].level).toBe('learning');
 const again=await page.request.post('/api/data',{data:{action:'approve',id:'e2e-practice',level:'learning',confirmed:true}});expect(again.status()).toBe(400);expect((await (await page.request.get('/api/data')).json()).assignments.filter((a:{payload:{previous?:string}})=>a.payload.previous==='e2e-practice')).toHaveLength(1);
});
