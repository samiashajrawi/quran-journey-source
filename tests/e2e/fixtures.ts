import {test as base,expect,type Page,type APIRequestContext} from '@playwright/test';
import {execFileSync} from 'node:child_process';
export {expect};
export const password=process.env.QJ_E2E_PASSWORD || (()=>{throw new Error('Set QJ_E2E_PASSWORD to a disposable local test password before running E2E tests')})(); // Public, disposable LOCAL fixture credential.
export const test=base.extend<{localData:void}>({localData:[async({},use)=>{
 execFileSync(process.execPath,['tests/e2e/seed.mjs'],{stdio:'pipe'});await use();
},{auto:true}]});
export async function apiLogin(request:APIRequestContext,role:'parent'|'student'|'teacher'|'other_parent'='parent'){
 const response=await request.post(role==='student'?'/api/student':'/api/account',{data:{action:'login',username:'e2e_'+role,password}});
 expect(response.ok(),await response.text()).toBeTruthy();
}
export async function loginStudent(page:Page,ar=false){
 await page.goto('/');
 await page.getByRole('button',{name:'Student sign in',exact:true}).waitFor();
 if(ar)await page.getByRole('button',{name:'العربية',exact:true}).click();
 await page.getByRole('button',{name:ar?'دخول الطالب':'Student sign in',exact:true}).click();
 const dialog=page.getByRole('dialog');
 await dialog.getByLabel(ar?'اسم المستخدم':'Username',{exact:true}).fill('e2e_student');
 await dialog.getByLabel(ar?'كلمة المرور':'Password',{exact:true}).fill(password);
 await dialog.getByRole('button',{name:ar?'ابدأ رحلتي':'Start my journey',exact:true}).click();
 await expect(page.getByRole('button',{name:(ar?'فتح قائمة حساب ':'Open account menu for ')+'E2E Learner',exact:true})).toBeVisible();
}
export async function accountMenu(page:Page,ar=false){
 const trigger=page.getByRole('button',{name:(ar?'فتح قائمة حساب ':'Open account menu for ')+'E2E Learner',exact:true});
 await trigger.click();return page.getByRole('menu',{name:ar?'قائمة الحساب':'Account menu',exact:true});
}
export async function navigateStudent(page:Page,id:'games'|'home'|'assignments'|'progress'|'help',ar=false){
 const title={games:ar?'الألعاب':'Games',home:ar?'المسار':'Trail',assignments:ar?'المهام':'Tasks',progress:ar?'المكافآت':'Rewards',help:ar?'المساعدة':'Help'}[id];
 const bottom=page.getByRole('navigation',{name:ar?'قائمة الطالب':'Student menu',exact:true});
 if(await bottom.isVisible())await bottom.getByRole('button',{name:title,exact:true}).click();
 else await page.locator('.sidebar nav').getByRole('button',{name:id==='home'?(ar?'نظرة عامة':'Overview'):id==='assignments'?(ar?'المهام':'Assignments'):id==='progress'?(ar?'التقدم والمكافآت':'Progress & rewards'):title,exact:true}).click();
}
