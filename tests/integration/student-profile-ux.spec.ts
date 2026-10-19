import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,login} from './fixtures';

// These tests replay the exact POST through page.route. Service workers can hide
// that request from Playwright; the student-account journeys keep them enabled.
test.use({serviceWorkers:'block'});

test('BJJ stepwise promotion confirms date, persists once, keeps history and cancels without edits',async({page},info)=>{
 const a=await academy(),student=randomUUID();
 expect((await a.db.rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Alumno de ascenso ficticio',p_discipline:'BJJ',p_grade:'White',p_active:true})).error).toBeNull();
 expect((await a.db.rpc('save_student_discipline',{p_student:student,p_discipline:'BJJ',p_grade:'White',p_degrees:3,p_since:'2026-01-01',p_active:true,p_revision:1})).error).toBeNull();
 await login(page,a,`${a.base}/students/${student}`);
 await expect(page.locator('.student-profile-nav')).toHaveCount(0);
 const card=page.locator('.sport-progress').first(),next=card.getByRole('button',{name:'Siguiente grado',exact:true});
 await expect(card.locator('.sport-edit[open]')).toHaveCount(0);await next.click();
 const confirm=card.getByRole('region',{name:'Registrar ascenso',exact:true});
 await expect(confirm.getByLabel('Fecha del ascenso',{exact:true})).toBeFocused();
 await expect(confirm.locator('.promotion-next')).toContainText('4 grados');
 await confirm.getByRole('button',{name:'Cancelar',exact:true}).click();await expect(next).toBeFocused();await expect(card.locator('.student-belt')).toContainText('3 grados');
 await next.click();await confirm.getByLabel('Fecha del ascenso',{exact:true}).fill('2026-02-01');
 let captured:{url:string;body:Buffer;headers:Record<string,string>}|undefined;
 await page.route('**/students/**',async route=>{if(route.request().method()==='POST')captured={url:route.request().url(),body:route.request().postDataBuffer()!,headers:route.request().headers()};await route.continue();});
 await confirm.getByRole('button',{name:'Confirmar ascenso',exact:true}).click();await expect(card.locator('.student-belt')).toContainText('4 grados');await expect(confirm).toHaveCount(0);await page.unrouteAll();
 expect(captured).toBeTruthy();
 // Replaying the identical lost-response request must not apply a second promotion.
 expect((await page.request.post(captured!.url,{data:captured!.body,headers:captured!.headers})).ok()).toBe(true);
 const row=(await a.db.from('student_disciplines').select('id,grade,degrees,grade_since,revision').eq('student_id',student).single()).data!;expect(row).toMatchObject({grade:'White',degrees:4,grade_since:'2026-02-01',revision:3});
 expect((await a.db.from('student_grade_history').select('id').eq('discipline_id',row.id).eq('grade','White').eq('degrees',4)).data).toHaveLength(1);
 const panel=card.locator('.student-belt .belt-degree-panel');await expect(panel.locator('i')).toHaveCount(4);
 const positions=await panel.locator('i').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().left));expect(positions.every((x,i)=>i===0||x<positions[i-1])).toBe(true);
 const measures=await panel.evaluate(e=>{const p=e.getBoundingClientRect(),bars=Array.from(e.children).map(b=>b.getBoundingClientRect()).sort((a,b)=>a.left-b.left);return {left:bars[0].left-p.left,right:p.right-bars.at(-1)!.right};});expect(measures.left).toBeGreaterThanOrEqual(3);expect(measures.right).toBeLessThanOrEqual(6);
 await card.getByRole('button',{name:'Siguiente cinturón',exact:true}).click();await expect(confirm.locator('.promotion-next')).toContainText('Azul');await confirm.getByLabel('Fecha del ascenso',{exact:true}).fill('2026-03-01');await confirm.getByRole('button',{name:'Confirmar ascenso',exact:true}).click();await expect(card.locator('.student-belt')).toContainText('Azul');await expect(card.locator('.student-belt .belt-degree-panel i')).toHaveCount(0);
 await page.reload();await expect(card.locator('.student-belt')).toContainText('Azul');await expect(card.locator('.current-grade')).toContainText('mar');
 const path=new URL(page.url()).pathname;
 for(const [locale,label]of [['en','Next degree'],['pt','Próximo grau'],['es','Siguiente grado']]){await page.goto(path.replace('/es/',`/${locale}/`));await expect(card.getByRole('button',{name:label,exact:true})).toBeVisible();}
 mkdirSync('.local/student-profile-ux',{recursive:true});await card.scrollIntoViewIfNeeded();await page.screenshot({path:`.local/student-profile-ux/promotion-${info.project.name}.png`,animations:'disabled',scale:'css'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('senior colours keep their own degree bars through 7, 8, 9 and honorary 10 with no eleventh degree',async({page},info)=>{
 const a=await academy(),student=randomUUID();
 expect((await a.db.rpc('save_student',{p_org:a.org.id,p_location:a.location,p_id:student,p_name:'Graduación superior ficticia',p_discipline:'BJJ',p_grade:'Black',p_active:true})).error).toBeNull();
 expect((await a.db.rpc('save_student_discipline',{p_student:student,p_discipline:'BJJ',p_grade:'Black',p_degrees:6,p_since:'2026-01-01',p_active:true,p_revision:1})).error).toBeNull();
 await login(page,a,`${a.base}/students/${student}`);const card=page.locator('.sport-progress').first();const rankPanel=card.locator('.student-belt .belt-degree-panel');await expect(rankPanel.locator('i')).toHaveCount(6);await expect(rankPanel).toHaveCSS('background-color','rgb(185, 48, 54)');await expect(rankPanel).toHaveCSS('border-left-color','rgb(255, 255, 255)');
 mkdirSync('.local/student-profile-ux',{recursive:true});await card.screenshot({path:`.local/student-profile-ux/black-6-${info.project.name}.png`,animations:'disabled',scale:'css'});
 for(const degree of [7,8,9,10]){
  await card.getByRole('button',{name:'Siguiente grado',exact:true}).click();
  const confirm=card.getByRole('region',{name:'Registrar ascenso',exact:true});if(degree===10)await expect(confirm).toContainText('honorífico');
  await confirm.getByRole('button',{name:'Confirmar ascenso',exact:true}).click();await expect(card.locator('.student-belt')).toContainText(`${degree} grados`);await expect(rankPanel.locator('i')).toHaveCount(degree);await expect(rankPanel).toHaveCSS('background-color','rgb(244, 245, 247)');await expect(rankPanel).toHaveCSS('border-left-color',degree<9?'rgb(155, 159, 166)':'rgb(202, 157, 36)');
  if(degree<9)await expect(card.locator('.student-belt .belt-segmented')).toHaveCount(1);else await expect(card.locator('.student-belt .belt-segmented')).toHaveCount(0);
  await card.getByText('Corregir nivel actual',{exact:true}).click();await expect(card.getByRole('combobox',{name:'Cinturón o nivel',exact:true})).toHaveValue('black');await expect(card.getByLabel('Grados o rayas',{exact:true})).toHaveValue(String(degree));await card.getByText('Corregir nivel actual',{exact:true}).click();
  mkdirSync('.local/student-profile-ux',{recursive:true});await card.screenshot({path:`.local/student-profile-ux/degree-${degree}-${info.project.name}.png`,animations:'disabled',scale:'css'});
 }
 await expect(card.locator('.bjj-promotion button')).toHaveCount(0);await page.reload();await expect(card.locator('.student-belt')).toContainText('10 grados');
 expect((await a.db.from('student_disciplines').select('grade,degrees').eq('student_id',student).single()).data).toMatchObject({grade:'Red',degrees:10});
 mkdirSync('.local/student-profile-ux',{recursive:true});await card.scrollIntoViewIfNeeded();await page.screenshot({path:`.local/student-profile-ux/senior-${info.project.name}.png`,animations:'disabled',scale:'css'});
});
