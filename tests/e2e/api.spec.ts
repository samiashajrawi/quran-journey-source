import {test,expect,apiLogin} from './fixtures';
test('a parent preview can read a child but cannot submit or spend coins',async({request})=>{
 await apiLogin(request,'parent');expect((await request.post('/api/account',{data:{action:'preview',student:'e2e-student'}})).ok()).toBeTruthy();
 const data=await (await request.get('/api/data')).json();expect(data.preview).toBe(true);expect(data.user.id).toBe('e2e-student');
 expect((await request.post('/api/data',{data:{action:'submit',id:'e2e-practice',text:'Not allowed'}})).status()).toBe(403);
 expect((await request.post('/api/games',{data:{action:'start',game:'letters',id:crypto.randomUUID(),maxCost:0}})).status()).toBe(403);
});
test('another family cannot preview, assign to, or change this student',async({request})=>{
 await apiLogin(request,'other_parent');
 expect((await request.post('/api/account',{data:{action:'preview',student:'e2e-student'}})).status()).toBe(403);
 const body={action:'create',students:['e2e-student'],passages:[{surah:1,from:1,to:7}],instructions:'Unrelated family',level:'memorize',completedInPerson:true};
 expect((await request.post('/api/data',{data:body})).status()).toBe(400);
 const data=await (await request.get('/api/data')).json();expect(data.assignments).toHaveLength(0);expect(data.students.map((s:{id:string})=>s.id)).toEqual(['e2e-other-student']);
});
test('assigned teachers see linked students but unrelated accounts do not',async({request})=>{
 await apiLogin(request,'teacher');const data=await (await request.get('/api/data')).json();expect(data.students.map((s:{id:string})=>s.id)).toEqual(['e2e-student']);expect(data.assignments.some((a:{id:string})=>a.id==='e2e-practice')).toBe(true);
 expect((await request.post('/api/data',{data:{action:'create',students:['e2e-other-student'],passages:[{surah:1,from:1,to:7}],instructions:'Not connected',completedInPerson:true}})).status()).toBe(400);
});
test('invalid student login does not create an authenticated session',async({request})=>{
 const response=await request.post('/api/student',{data:{username:'e2e_student',password:'Incorrect-fixture-password'}});expect(response.status()).toBe(400);expect(response.headers()['set-cookie']).toBeUndefined();expect((await (await request.get('/api/data')).json()).user).toBeNull();
});
