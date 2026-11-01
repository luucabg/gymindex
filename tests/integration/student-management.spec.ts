import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync} from 'node:fs';
import {academy,login} from './fixtures';

test.use({serviceWorkers:'block'});
const evidence='.local/student-management-20261030';
for(const [locale,add,nameLabel,sportLabel,beltLabel,degreesLabel,save,remove,confirmRemove,previous,restore,deleteLabel,confirmName,permanent,cancel,deleted] of [
 ['es','Añadir alumno','Nombre y apellidos','Primer deporte','Cinturón o nivel, si lo conoces','Grados','Guardar y abrir ficha','Quitar BJJ','Confirmar y quitar deporte','Deportes anteriores','Volver a añadir','Eliminar alumno','Escribe su nombre completo para confirmar','Eliminar definitivamente','Cancelar','Alumno eliminado.'],
 ['en','Add student','Full name','First discipline','Belt or level, if known','Degrees','Save and open profile','Remove BJJ','Confirm and remove discipline','Previous disciplines','Add again','Delete student','Enter their full name to confirm','Delete permanently','Cancel','Student deleted.'],
 ['pt','Adicionar aluno','Nome completo','Primeira modalidade','Faixa ou nível, se o souber','Graus','Guardar e abrir ficha','Retirar BJJ','Confirmar e retirar modalidade','Modalidades anteriores','Voltar a adicionar','Eliminar aluno','Escreva o nome completo para confirmar','Eliminar definitivamente','Cancelar','Aluno eliminado.'],
])test(`student management creates initial degrees, removes and restores a sport, and confirms deletion in ${locale}`,async({page},info)=>{
 const actor=await academy(),name='Alumno ficticio de gestión',errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await login(page,actor,actor.base+'/students?q=Alumno&status=active&sort=sports&direction=desc');
 if(locale!=='es'){await page.locator('.app-language-menu summary').click();await page.locator('.app-language-menu').getByRole('link',{name:locale==='en'?'English':'Português',exact:true}).click();await expect(page).toHaveURL(new RegExp('/'+locale+'/app/'));}
 await page.getByRole('button',{name:add,exact:true}).first().click();const dialog=page.getByRole('dialog'),form=dialog.locator('form');
 await form.getByLabel(nameLabel,{exact:true}).fill(name);await form.getByRole('combobox',{name:sportLabel,exact:true}).selectOption('BJJ');await form.getByRole('combobox',{name:beltLabel,exact:true}).selectOption('blue');
 const degrees=form.getByLabel(degreesLabel,{exact:true});await expect(degrees).toHaveAttribute('max','4');await degrees.fill('2');
 if(locale==='es'){
  const belts=form.getByRole('combobox',{name:beltLabel,exact:true});await belts.selectOption('black');await expect(degrees).toHaveAttribute('max','10');await degrees.fill('10');await expect(form.locator('input[name=grade]')).toHaveValue('Red');
  await belts.selectOption('custom');await form.getByLabel('Nombre del cinturón o nivel',{exact:true}).fill('Rojo');await expect(degrees).toHaveValue('9');
  await belts.selectOption('blue');await degrees.fill('2');
 }
 await expect(form.locator('.belt-preview')).toContainText('2');
 mkdirSync(evidence,{recursive:true});await degrees.scrollIntoViewIfNeeded();await page.screenshot({path:`${evidence}/create-${locale}-${info.project.name}.png`,animations:'disabled',scale:'css',caret:'initial'});
 await form.getByRole('button',{name:save,exact:true}).click();await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
 const student=(await actor.db.from('students').select('id').eq('organization_id',actor.org.id).eq('name',name).single()).data!.id;
 const discipline=(await actor.db.from('student_disciplines').select('id,grade,degrees').eq('student_id',student).single()).data!;expect(discipline).toMatchObject({grade:'Blue',degrees:2});
 expect((await actor.db.from('student_grade_history').select('id').eq('discipline_id',discipline.id)).data).toHaveLength(1);
 await page.getByRole('button',{name:remove,exact:true}).click();await dialog.getByRole('checkbox').check();await dialog.getByRole('button',{name:confirmRemove,exact:true}).click();
 await expect(page.locator('.sport-progress')).toHaveCount(0);await page.getByText(previous,{exact:true}).click();await page.getByRole('button',{name:restore,exact:true}).click();await expect(page.locator('.sport-progress')).toHaveCount(1);
 expect((await actor.db.from('student_grade_history').select('id').eq('discipline_id',discipline.id)).data).toHaveLength(1);
 await page.getByRole('button',{name:deleteLabel,exact:true}).click();const confirmation=dialog.getByLabel(confirmName,{exact:true}),submit=dialog.getByRole('button',{name:permanent,exact:true});
 await expect(submit).toBeDisabled();await confirmation.fill('Nombre incorrecto');await expect(submit).toBeDisabled();await confirmation.fill(name);await expect(submit).toBeEnabled();
 await dialog.getByRole('button',{name:cancel,exact:true}).click();expect((await actor.db.from('students').select('id').eq('id',student)).data).toHaveLength(1);
 await page.getByRole('button',{name:deleteLabel,exact:true}).click();await expect(confirmation).toHaveValue('');await expect(submit).toBeDisabled();await confirmation.fill(name);
 if(info.project.name.includes('mobile'))await page.setViewportSize({width:320,height:740});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`${evidence}/delete-${locale}-${info.project.name}.png`,animations:'disabled',scale:'css',caret:'initial'});
 await submit.click();await expect(page.getByRole('status').filter({hasText:deleted})).toBeVisible();await expect(page).toHaveURL(/\/students\?/);
 const params=new URL(page.url()).searchParams;expect(params.get('q')).toBe('Alumno');expect(params.get('status')).toBe('active');expect(params.get('sort')).toBe('sports');expect(params.get('direction')).toBe('desc');
 expect((await actor.db.from('students').select('id').eq('id',student)).data).toHaveLength(0);expect(errors).toEqual([]);
});

test('student sorting preserves pagination and filters and location contact saves without explanatory photo noise',async({page},info)=>{
 const actor=await academy(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 for(let i=0;i<29;i++)expect((await actor.db.rpc('save_student',{p_org:actor.org.id,p_location:actor.location,p_id:randomUUID(),p_name:`Ficticio ${String(i).padStart(2,'0')}`,p_discipline:'BJJ',p_grade:'White',p_active:true})).error).toBeNull();
 await login(page,actor,actor.base+'/students?q=Ficticio&status=active');
 if(info.project.name.includes('mobile'))await page.getByRole('combobox',{name:'Ordenar por',exact:true}).selectOption('name:desc');
 else await page.getByRole('link',{name:'Ordenar por Nombre, descendente',exact:true}).click();
 await expect(page.locator('.student-name').first()).toContainText('Ficticio 28');await expect(page).toHaveURL(/direction=desc/);
 if(!info.project.name.includes('mobile')){
  await expect(page.locator('.student-mobile-sort')).toBeHidden();await expect(page.getByRole('columnheader').filter({hasText:'Nombre'})).toHaveAttribute('aria-sort','descending');
  await page.getByRole('link',{name:'Ordenar por Nombre, ascendente',exact:true}).click();await expect(page.locator('.student-name').first()).toContainText('Ficticio 00');
  await expect(page.getByRole('columnheader').filter({hasText:'Nombre'})).toHaveAttribute('aria-sort','ascending');await page.getByRole('link',{name:'Ordenar por Nombre, descendente',exact:true}).click();await expect(page.locator('.student-name').first()).toContainText('Ficticio 28');
 }
 await page.getByRole('link',{name:'Página siguiente',exact:true}).click();await expect(page.locator('.student-name')).toHaveCount(4);await expect(page.locator('.student-name').first()).toContainText('Ficticio 03');
 const list=new URL(page.url()).search;await page.locator('.student-name').first().click();await page.getByRole('link',{name:'Volver a alumnos',exact:true}).first().click();await expect(page.locator('main h1')).toHaveText('Alumnos');for(const [key,value] of new URLSearchParams(list))expect(new URL(page.url()).searchParams.get(key)).toBe(value);
 const lastPage=(await actor.db.from('students').select('id,name').eq('organization_id',actor.org.id).order('name',{ascending:false}).range(25,28)).data!;
 for(const student of lastPage)expect((await actor.db.rpc('delete_student',{p_student:student.id,p_confirmation:student.name})).error).toBeNull();
 await page.reload();await expect(page.getByRole('heading',{name:'Esta página ya no tiene alumnos',exact:true})).toBeVisible();await page.getByRole('link',{name:'Volver a la primera página',exact:true}).click();await expect(page.locator('.student-name').first()).toContainText('Ficticio 28');
 const documentOrigin=await page.evaluate(()=>performance.timeOrigin);
 await page.locator('.students-filters button').click();await expect.poll(()=>new URL(page.url()).searchParams.get('location')).toBe('');await expect(page.locator('.student-name').first()).toContainText('Ficticio 28');expect(new URL(page.url()).searchParams.get('direction')).toBe('desc');expect(await page.evaluate(()=>performance.timeOrigin)).toBe(documentOrigin);
 if(info.project.name.includes('mobile'))await page.locator('.student-mobile-sort').scrollIntoViewIfNeeded();await page.screenshot({path:`${evidence}/sorted-${info.project.name}.png`,animations:'disabled',scale:'css',caret:'initial'});
 await page.goto(actor.base+'/team?edit='+actor.location+'#location-editor');
 const editor=page.locator('#location-editor'),contact='Entrenadora ficticia de la sede Horizonte Norte';await editor.getByLabel('Persona encargada (opcional)',{exact:true}).fill(contact);await editor.getByRole('button',{name:'Guardar sede 1',exact:true}).click();
 await expect(page.locator('.location-list')).toContainText(contact);expect((await actor.db.from('locations').select('responsible_name').eq('id',actor.location).single()).data?.responsible_name).toBe(contact);
 await page.goto(actor.base+'/team?edit='+actor.location+'#location-editor');await expect(editor.getByLabel('Persona encargada (opcional)',{exact:true})).toHaveValue(contact);
 await expect(page.getByText('Usa el logo o una foto de esta sede.',{exact:false})).toHaveCount(0);await expect(page.getByText('Solo se enviará la foto que elijas y confirmes.',{exact:false})).toHaveCount(0);
 if(info.project.name.includes('mobile'))await page.setViewportSize({width:320,height:740});
 await expect(editor.getByRole('button',{name:'Guardar sede 1',exact:true})).toBeEnabled();await editor.scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`${evidence}/location-${info.project.name}.png`,animations:'disabled',scale:'css',caret:'initial'});expect(errors).toEqual([]);
});
