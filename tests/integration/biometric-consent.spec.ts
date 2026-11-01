import {test,expect} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';
import {academy,login} from './fixtures';
const terms='Condiciones sintéticas para pruebas locales. El reconocimiento de asistencia es opcional, con registro manual sin perjuicio. Las fotos se conservan 72 horas. El proveedor y los datos de este documento son ficticios. No autoriza publicidad.';

test('a new academy saves the default document without writing legal or provider text and retains reviewed facts',async({page},info)=>{
 const owner=await academy();
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await login(page,owner,`${owner.base}/recognition?location=${owner.location}#consent-policies`);
 await expect(page.getByRole('heading',{name:'Procesamiento facial desactivado',exact:true})).toBeVisible();
 const section=page.locator('#consent-policies'),custom=section.locator('.consent-customization');
 await expect(custom).not.toHaveAttribute('open');
 await expect(section.getByRole('textbox',{name:'Proveedor que reconocerá las caras',exact:true})).toBeHidden();
 const country=section.getByRole('combobox',{name:'País de esta sede',exact:true});await expect(country).toHaveValue('ES');
 await country.selectOption('IE');await expect(section.locator('input[name="terms"]')).toHaveValue(/Data Protection Act 2018/);await expect(section.locator('input[name="terms"]')).not.toHaveValue(/LOPDGDD/);
 await country.selectOption('ES');await expect(section.getByRole('combobox',{name:'Idioma del documento',exact:true})).toHaveValue('es');
 const before=await section.locator('input[name="terms"]').inputValue();expect(before).toContain('Amazon Rekognition');expect(before).toContain('72 horas');expect(before).toContain('todavía no está configurada');
 await section.getByRole('button',{name:'Guardar documento revisado',exact:true}).click();expect((await owner.db.from('biometric_policies').select('id').eq('location_id',owner.location)).data).toEqual([]);
 await section.getByLabel('Persona o empresa responsable de los datos',{exact:true}).fill('Responsable sintético');
 await section.getByLabel('Dirección del responsable',{exact:true}).fill('Dirección sintética 10');
 await section.getByLabel('Correo para consultas de privacidad',{exact:true}).fill('privacy@example.test');
 const reviewed=section.getByLabel('El responsable ha revisado el documento',{exact:false});await expect(reviewed).not.toBeChecked();await reviewed.check();
 await section.getByLabel('Dirección del responsable',{exact:true}).fill('Dirección sintética 11');await expect(reviewed).not.toBeChecked();
 await section.getByText('Leer el documento completo',{exact:true}).click();await expect(section.locator('.consent-draft-preview')).toContainText('Responsable sintético');
 await page.screenshot({path:`.local/qa/consent-default-before-save-${info.project.name}.png`,fullPage:true});
 await reviewed.check();await section.getByRole('button',{name:'Guardar documento revisado',exact:true}).click();await expect(section).toContainText('versión 1');
 const stored=await owner.db.from('biometric_policies').select('*').eq('location_id',owner.location).eq('active',true).single();expect(stored.error).toBeNull();expect(stored.data).toMatchObject({controller_name:'Responsable sintético',controller_address:'Dirección sintética 11',country_code:'ES',locale:'es',evidence_months:12,validity_mode:'until_withdrawn'});expect(stored.data!.terms.replaceAll('\r\n','\n')).toBe(before);
 await page.reload();await expect(section.getByLabel('Dirección del responsable',{exact:true})).toHaveValue('Dirección sintética 11');expect((await section.locator('input[name="terms"]').inputValue()).replaceAll('\r\n','\n')).toBe(before);
 await section.getByText('Personalizar documento (opcional)',{exact:true}).click();await expect(section.getByLabel('Vigencia del permiso',{exact:true})).toHaveValue('until_withdrawn');await reviewed.check();await section.getByLabel('Archivo del justificante después de finalizar el permiso (meses)',{exact:true}).fill('6');await expect(reviewed).not.toBeChecked();const editor=section.getByRole('textbox',{name:'Documento para revisar',exact:true});
 await editor.fill((await editor.inputValue())+'\n\nCondición sintética revisada para esta sede.');await reviewed.check();await country.selectOption('IE');await expect(reviewed).not.toBeChecked();await expect(section.locator('input[name="context_current"]')).toHaveValue('no');await expect(editor).toHaveValue(/Condición sintética revisada/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`.local/qa/consent-default-custom-${info.project.name}.png`,fullPage:true});expect(errors).toEqual([]);
 await country.selectOption('ES');await expect(section.locator('input[name="context_current"]')).toHaveValue('yes');await reviewed.check();
 await section.getByRole('button',{name:'Guardar nueva versión revisada',exact:true}).click();await expect(section).toContainText('versión 2');
 const revised=await owner.db.from('biometric_policies').select('version,terms').eq('location_id',owner.location).eq('active',true).single();expect(revised.error).toBeNull();expect(revised.data!.version).toBe(2);expect(revised.data!.terms).toContain('Condición sintética revisada para esta sede.');
 await owner.db.auth.signOut();
});

for(const [country,language,read,proceed,submit,law] of [
 ['PT','pt','Ler documento','Continuar para a assinatura','Assinar e guardar consentimento','Lei n.º 58/2019'],
 ['BR','pt-BR','Ler documento','Continuar para a assinatura','Assinar e salvar consentimento','LGPD'],
 ['GE','ka','დოკუმენტის წაკითხვა','ხელმოწერაზე გადასვლა','ხელმოწერა და თანხმობის შენახვა','State Audit Office of Georgia'],
] as const)test(`${country} native document can be read signed and downloaded with immutable evidence`,async({page},info)=>{
 const imageWarnings:string[]=[];
 page.on('console',message=>{if(message.type()==='warning'&&message.text().includes('has either width or height modified'))imageWarnings.push('image_aspect_ratio_warning');});
 const owner=await academy(),student=randomUUID(),errors:string[]=[],documentPrefetches:string[]=[];page.on('pageerror',error=>errors.push(error.message));page.on('request',request=>{if(new URL(request.url()).pathname.startsWith(`${owner.base}/consents/`)&&request.headers()['next-router-prefetch'])documentPrefetches.push(new URL(request.url()).pathname);});
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Synthetic Student ბენიძე',p_discipline:'BJJ',p_grade:'White',p_active:true})).error).toBeNull();
 await login(page,owner,`${owner.base}/recognition?location=${owner.location}#consent-policies`);
 await page.getByText('Personalizar documento (opcional)',{exact:true}).click();await page.getByText('Detalles para generar el texto base',{exact:true}).click();
 for(const [label,value] of [
  ['Persona o empresa responsable de los datos','Synthetic controller'],['Dirección del responsable','Synthetic address 10'],['Correo para consultas de privacidad','privacy@example.test'],
  ['Proveedor que reconocerá las caras','Synthetic provider, inactive'],['Países o regiones donde se procesarán y guardarán los datos','Synthetic test region'],['Cuándo se borrarán las referencias faciales','Synthetic reference retention'],
  ['Otros destinatarios y para qué acceden','Synthetic recipients'],['Transferencias internacionales y garantías','Synthetic safeguards, no actual biometric transfer'],['Conservación de las asistencias confirmadas','Synthetic attendance retention'],['Copias de seguridad y borrado al restaurar','Synthetic backups'],['Delegado de protección de datos, si existe','Synthetic privacy contact'],['Archivo del justificante después de finalizar el permiso (meses)','12']
 ])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByRole('combobox',{name:'País de esta sede',exact:true}).selectOption(country);await expect(page.getByRole('combobox',{name:'Idioma del documento',exact:true})).toHaveValue(language);
 await page.getByRole('button',{name:'Usar texto base',exact:true}).click();await expect(page.getByRole('textbox',{name:'Documento para revisar',exact:true})).toHaveValue(new RegExp(law.replaceAll('.','\\.')));
 if(country==='GE')await expect(page.getByRole('textbox',{name:'Documento para revisar',exact:true})).toHaveValue(/მე-9 მუხლი/);
 await page.getByLabel('El responsable ha revisado el documento',{exact:false}).check();await page.getByRole('button',{name:'Guardar documento revisado',exact:true}).click();await expect(page.locator('#consent-policies')).toContainText('versión 1');
 await page.goto(`${owner.base}/students/${student}`);await page.getByRole('button',{name:read,exact:true}).click();await expect(page.locator('.consent-flow')).toHaveAttribute('lang',language);
 const proceedButton=page.getByRole('button',{name:proceed,exact:true});await expect(proceedButton).toBeDisabled();await page.locator('.consent-reader-end').scrollIntoViewIfNeeded();await proceedButton.click();
 await page.locator('input[name="identity"]').fill('123A');await page.locator('input[name="witness"]').fill('Synthetic Witness');await page.locator('input[name="checked"]').check();await page.locator('input[name="explicit"]').check();
 const canvas=page.locator('.signature-field canvas');await canvas.scrollIntoViewIfNeeded();const box=(await canvas.boundingBox())!;
 await page.mouse.move(box.x+20,box.y+30);await page.mouse.down();await page.mouse.move(box.x+100,box.y+65,{steps:8});await page.mouse.move(box.x+155,box.y+25,{steps:8});await page.mouse.up();
 await page.getByRole('button',{name:submit,exact:true}).click();const consent=page.getByRole('region',{name:'Permiso de reconocimiento facial'});await expect(consent).toContainText('Firmado');await page.reload();await expect(consent).toContainText('Firmado');
 const result=await owner.db.from('biometric_consents').select('id,snapshot,record_hash,expires_at,valid_until').eq('student_id',student).single();expect(result.error).toBeNull();expect(result.data!.snapshot).toMatchObject({policy:{country_code:country,locale:language,validity_mode:'until_withdrawn'}});expect(result.data!.expires_at).toBeNull();expect(result.data!.valid_until).toBeNull();
 const response=await page.request.get(`/api/consent-document?record=${result.data!.id}&download=1`);expect(response.status()).toBe(200);expect(response.headers()['cache-control']).toContain('no-store');
 mkdirSync('.local/consent-six',{recursive:true});writeFileSync(`.local/consent-six/${country}-${info.project.name}.pdf`,await response.body());
 expect(documentPrefetches).toEqual([]);await consent.getByRole('link',{name:/^Ver documento \(/}).click();await expect(page.locator('.consent-document-text')).toContainText(law);await page.screenshot({path:`.local/consent-six/${country}-${info.project.name}.png`,fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
 await expect.poll(()=>page.locator('.consent-signature').evaluate(image=>{const img=image as HTMLImageElement;return img.complete&&img.naturalWidth===Number(img.getAttribute('width'))&&img.naturalHeight===Number(img.getAttribute('height'));})).toBe(true);
 expect(imageWarnings).toEqual([]);
 if(country==='GE'&&info.project.name==='consent-desktop'){writeFileSync('.local/consent-six/qa.local.json',JSON.stringify({email:owner.email,password:owner.password,base:owner.base,student,location:owner.location}));await page.context().storageState({path:'.local/consent-six/state.local.json'});}
 await owner.db.auth.signOut();
});

test('location country, language and authority guide drafting and a German signature persists on mobile',async({page},info)=>{
 const owner=await academy(),student=randomUUID();
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Synthetic Student',p_discipline:'BJJ',p_grade:'White',p_active:true})).error).toBeNull();
 await login(page,owner,`${owner.base}/recognition?location=${owner.location}#consent-policies`);
 await page.getByText('Personalizar documento (opcional)',{exact:true}).click();await page.getByText('Detalles para generar el texto base',{exact:true}).click();
 for(const [label,value] of [
  ['Persona o empresa responsable de los datos','Fiktiver Verantwortlicher'],['Dirección del responsable','Fiktive Anschrift 10'],['Correo para consultas de privacidad','privacy@example.test'],
  ['Proveedor que reconocerá las caras','Fiktiver Anbieter, ohne Aktivierung'],['Países o regiones donde se procesarán y guardarán los datos','Europäische Union, fiktive Testdaten'],['Cuándo se borrarán las referencias faciales','Nach Widerruf, fiktive Testbedingungen'],
  ['Otros destinatarios y para qué acceden','Nur fiktive Empfänger'],['Transferencias internacionales y garantías','Keine Übermittlungen in diesem fiktiven Test'],['Conservación de las asistencias confirmadas','Fiktive Testfrist'],['Copias de seguridad y borrado al restaurar','Fiktive Sicherungskopien, Löschung nach Test'],['Delegado de protección de datos, si existe','Fiktiver Datenschutzkontakt']
 ])await page.getByLabel(label,{exact:true}).fill(value);
 const country=page.getByRole('combobox',{name:'País de esta sede',exact:true}),language=page.getByRole('combobox',{name:'Idioma del documento',exact:true}),editor=page.getByRole('textbox',{name:'Documento para revisar',exact:true});
 await country.selectOption('ES');await expect(language).toHaveValue('es');await page.getByRole('button',{name:'Usar texto base',exact:true}).click();await expect(editor).toHaveValue(/LOPDGDD/);
 await country.selectOption('IE');await expect(language).toHaveValue('en');await expect(page.getByLabel('He adaptado el texto',{exact:false})).not.toBeChecked();await expect(page.locator('input[name="context_current"]')).toHaveValue('no');
 await page.getByRole('button',{name:'Usar texto base',exact:true}).click();await expect(editor).toHaveValue(/Data Protection Act 2018/);await expect(editor).not.toHaveValue(/LOPDGDD|AEPD/);await expect(page.locator('input[name="context_current"]')).toHaveValue('yes');
 await country.selectOption('OTHER');await expect(page.getByRole('button',{name:'Usar texto base',exact:true})).toBeHidden();await expect(page.getByLabel('Nombre del país',{exact:true})).toBeVisible();
 await country.selectOption('DE');await expect(language).toHaveValue('de');await expect(page.getByRole('button',{name:'Usar texto base',exact:true})).toBeDisabled();await page.getByLabel('Autoridad de protección de datos y su web',{exact:true}).fill('Fiktive Landesaufsicht, https://example.test');
 await language.selectOption('en');await page.getByRole('button',{name:'Usar texto base',exact:true}).click();await expect(editor).toHaveValue(/Bundesdatenschutzgesetz/);await expect(editor).toHaveValue(/1. Purpose/);
 await language.selectOption('de');await page.getByRole('button',{name:'Usar texto base',exact:true}).click();await expect(editor).toHaveValue(/1. Zweck/);await page.getByLabel('Archivo del justificante después de finalizar el permiso (meses)',{exact:true}).fill('12');await page.getByLabel('El responsable ha revisado el documento',{exact:false}).check();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Guardar documento revisado',exact:true}).click();await expect(page.locator('#consent-policies')).toContainText('versión 1');
 await page.goto(`${owner.base}/students/${student}`);await page.getByRole('button',{name:'Dokument lesen',exact:true}).click();await expect(page.locator('.consent-flow')).toHaveAttribute('lang','de');await expect(page.locator('.consent-pdf-text, .consent-pdf-view .sr-only')).toContainText('Fiktive Landesaufsicht');await page.locator('.consent-reader-end').scrollIntoViewIfNeeded();await page.getByRole('button',{name:'Weiter zur Unterschrift'}).click();
 await page.getByLabel('Ausweis: letzte vier Zeichen',{exact:true}).fill('123A');await page.getByLabel('Name der Person, die die Identität prüft',{exact:true}).fill('Fiktiver Trainer');await page.getByLabel('Ich habe die Identität',{exact:false}).check();await page.getByLabel('Ich willige ausdrücklich',{exact:false}).check();
 const canvas=page.locator('.signature-field canvas');await canvas.scrollIntoViewIfNeeded();const box=(await canvas.boundingBox())!;await page.mouse.move(box.x+20,box.y+30);await page.mouse.down();await page.mouse.move(box.x+95,box.y+65,{steps:8});await page.mouse.move(box.x+150,box.y+25,{steps:8});await page.mouse.up();await page.getByRole('button',{name:'Unterschreiben und Einwilligung speichern'}).click();await expect(page.getByRole('region',{name:'Permiso de reconocimiento facial'})).toContainText('Firmado');
 const result=await owner.db.from('biometric_consents').select('id,snapshot').eq('student_id',student).single();expect(result.error).toBeNull();const record=result.data!;expect(record.snapshot).toMatchObject({policy:{country_code:'DE',locale:'de',supervisory_authority:'Fiktive Landesaufsicht, https://example.test'}});
 const pdf=await page.request.get(`/api/consent-document?record=${record.id}&download=1`);expect(pdf.status()).toBe(200);mkdirSync('.local/consent-country',{recursive:true});writeFileSync(`.local/consent-country/german-${info.project.name}.pdf`,await pdf.body());
 await page.goto(`${owner.base}/consents/${record.id}`);await page.screenshot({path:`.local/consent-country/german-${info.project.name}.png`,fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 if(info.project.name==='consent-desktop'){writeFileSync('.local/consent-country/qa.local.json',JSON.stringify({email:owner.email,password:owner.password,base:owner.base,student,location:owner.location}));await page.context().storageState({path:'.local/consent-country/state.local.json'});}
 await owner.db.auth.signOut();
});

test('policy, witnessed signature, immutable copy, new version and withdrawal persist',async({page,browser},info)=>{
 const owner=await academy(),student=randomUUID(),errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno sintético',p_discipline:'Judo',p_grade:'Blanco',p_active:true})).error).toBeNull();
 await login(page,owner,`${owner.base}/students/${student}`);
 const consent=page.getByRole('region',{name:'Permiso de reconocimiento facial'});
 await expect(consent).toContainText('Sin permiso firmado');await consent.getByRole('link',{name:'Configurar documento de esta sede'}).click();
 await page.getByText('Personalizar documento (opcional)',{exact:true}).click();await page.getByText('Detalles para generar el texto base',{exact:true}).click();
 await page.getByLabel('Persona o empresa responsable de los datos',{exact:true}).fill('Responsable sintético');
 await page.getByLabel('Dirección del responsable',{exact:true}).fill('Dirección sintética 10');
 await page.getByLabel('Correo para consultas de privacidad',{exact:true}).fill('privacy@example.test');
 await page.getByRole('combobox',{name:'País de esta sede',exact:true}).selectOption('ES');
 await page.getByLabel('Proveedor que reconocerá las caras',{exact:true}).fill('Proveedor ficticio para pruebas');
 await page.getByLabel('Países o regiones donde se procesarán y guardarán los datos',{exact:true}).fill('Unión Europea, entorno ficticio');
 await page.getByLabel('Cuándo se borrarán las referencias faciales',{exact:true}).fill('Retirada del permiso, condiciones sintéticas sin activación.');
 await page.getByLabel('Transferencias internacionales y garantías',{exact:true}).fill('');await expect(page.getByRole('button',{name:'Usar texto base',exact:true})).toBeDisabled();
 await page.getByLabel('Otros destinatarios y para qué acceden',{exact:true}).fill('Solo destinatarios ficticios para esta prueba.');
 await page.getByLabel('Transferencias internacionales y garantías',{exact:true}).fill('Garantías ficticias. Copia disponible en el contacto de privacidad.');
 await page.getByLabel('Conservación de las asistencias confirmadas',{exact:true}).fill('Plazo ficticio para la prueba.');
 await page.getByLabel('Copias de seguridad y borrado al restaurar',{exact:true}).fill('Política ficticia de eliminación y restauración.');
 await page.getByLabel('Delegado de protección de datos, si existe',{exact:true}).fill('Contacto ficticio de privacidad.');
 await page.getByRole('button',{name:'Usar texto base',exact:true}).click();
 await expect(page.getByRole('textbox',{name:'Documento para revisar',exact:true})).toHaveValue(/Proveedor ficticio para pruebas/);
 await page.getByLabel('Archivo del justificante después de finalizar el permiso (meses)',{exact:true}).fill('12');
 await page.getByLabel('El responsable ha revisado el documento',{exact:false}).check();
 await page.getByRole('button',{name:'Guardar documento revisado',exact:true}).click();
 await expect(page.locator('#consent-policies')).toContainText('versión 1');
 await page.goto(`${owner.base}/students/${student}`);await consent.getByRole('button',{name:'Leer documento',exact:true}).click();await expect(page.getByRole('button',{name:'Continuar a la firma'})).toBeDisabled();
 await expect(page.locator('.consent-reader')).toHaveCSS('opacity','1');mkdirSync('.local/insights',{recursive:true});await page.screenshot({path:`.local/insights/reader-${info.project.name}.png`});
 await page.locator('.consent-reader-end').scrollIntoViewIfNeeded();await page.getByRole('button',{name:'Continuar a la firma'}).click();
 await page.getByLabel('Documento de identidad: últimos 4 caracteres',{exact:true}).fill('123A');
 await page.getByLabel('Nombre del responsable que comprueba la identidad',{exact:true}).fill('Profesor sintético');
 await expect(page.getByLabel('He comprobado la identidad',{exact:false})).not.toBeChecked();
 await page.getByLabel('He comprobado la identidad',{exact:false}).check();
 await page.getByLabel('Consiento expresamente el reconocimiento facial',{exact:false}).check();
 // Blank signatures must be rejected while retaining the form values.
 await page.getByRole('button',{name:'Firmar y guardar permiso',exact:true}).click();
 await expect(consent.getByRole('alert')).toContainText('Dibuja la firma');
 await expect(page.getByLabel('Documento de identidad: últimos 4 caracteres')).toHaveValue('123A');
 const canvas=page.locator('.signature-field canvas');await canvas.scrollIntoViewIfNeeded();const box=(await canvas.boundingBox())!;
 await page.mouse.move(box.x+20,box.y+35);await page.mouse.down();await page.mouse.move(box.x+90,box.y+65,{steps:10});await page.mouse.move(box.x+150,box.y+25,{steps:10});await page.mouse.up();
 await page.getByRole('button',{name:'Firmar y guardar permiso',exact:true}).click();await expect(consent).toContainText('Firmado');
 await page.reload();await expect(consent).toContainText('Firmado');
 const saved=await owner.db.from('biometric_consents').select('*').eq('student_id',student).single();expect(saved.error).toBeNull();const record=saved.data!;
 expect(record.record_hash).toHaveLength(64);expect(record.signature.length).toBeLessThan(22000);expect(record.identity_last4).toBe('123A');expect(record.valid_until).toBeNull();expect(record.expires_at).toBeNull();
 await consent.getByRole('link',{name:/Ver documento/}).click();await expect(page.locator('.consent-document')).toContainText('Alumno sintético');
 const pdf=await page.request.get(`/api/consent-document?record=${record.id}&download=1`);expect(pdf.status()).toBe(200);expect(pdf.headers()['content-type']).toContain('application/pdf');expect(pdf.headers()['cache-control']).toContain('no-store');expect((await pdf.body()).subarray(0,5).toString()).toBe('%PDF-');
 await expect(page.locator('.consent-document-text')).toContainText('Esta autorización seguirá siendo válida');await expect(page.locator('.consent-document-text')).toContainText('12 meses después de que finalice');await expect(page.locator('.consent-document')).not.toContainText('1970');
 writeFileSync(`.local/qa/consent-continuing-${info.project.name}.pdf`,await pdf.body());
 await expect(page.locator('.consent-signature')).toBeVisible();await expect(page.locator('.consent-document')).toContainText(record.record_hash);
 expect((await page.request.get(page.url())).headers()['cache-control']).toContain('no-store');
 await page.emulateMedia({media:'print'});await expect(page.locator('.app-sidebar')).toBeHidden();await expect(page.locator('.consent-print-actions')).toBeHidden();
 mkdirSync('.local/qa',{recursive:true});await page.screenshot({path:`.local/qa/consent-document-${info.project.name}.png`,fullPage:true});await page.emulateMedia({media:'screen'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 const outsider=await academy(),other=await browser.newContext({baseURL:new URL(page.url()).origin});
 try{const otherPage=await other.newPage();await login(otherPage,outsider,outsider.base);await otherPage.goto(`${outsider.base}/consents/${record.id}`);await expect(otherPage.getByRole('heading',{name:'404',exact:true})).toBeVisible();await expect(otherPage.locator('.consent-document')).toHaveCount(0);expect((await otherPage.request.get(`/api/consent-document?record=${record.id}`)).status()).toBe(400);expect((await outsider.db.from('biometric_consents').select('id').eq('id',record.id)).data).toEqual([]);}finally{await other.close();await outsider.db.auth.signOut();}
 for(const active of [false,true]){
  expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno sintético',p_discipline:'Judo',p_grade:'Blanco',p_active:active})).error).toBeNull();
  if(!active)await page.getByRole('link',{name:'Volver al alumno',exact:true}).click();else await page.reload();
  await expect(consent.locator('.status-pill')).toHaveText('Permiso finalizado');
 }
 await expect(consent.getByRole('button',{name:'Leer documento',exact:true})).toBeVisible();await consent.getByRole('link',{name:/Ver documento/}).click();await expect(page.locator('.consent-document')).toContainText(record.record_hash);
 const second=await owner.db.rpc('publish_biometric_policy',{p_id:randomUUID(),p_location:owner.location,p_locale:'es',p_controller:'Otro responsable sintético',p_address:'Dirección sintética 10',p_email:'privacy@example.test',p_terms:terms+' Versión nueva.',p_months:6,p_reviewed:true});expect(second.error).toBeNull();
 await page.reload();await expect(page.locator('.consent-document')).toContainText('Responsable sintético');await expect(page.locator('.consent-document')).not.toContainText('Otro responsable');
 await page.goto(`${owner.base}/students/${student}`);await expect(consent).toContainText('Condiciones actualizadas');await consent.getByText('Retirar permiso',{exact:true}).click();
 await consent.getByRole('button',{name:'Confirmar retirada'}).click();await expect(consent.locator('.status-pill')).toHaveText('Retirado');
 const withdrawn=await owner.db.from('biometric_consents').select('*').eq('id',record.id).single();expect(withdrawn.error).toBeNull();expect(withdrawn.data!.valid_until).toBeTruthy();expect(withdrawn.data!.expires_at).toBeTruthy();expect(withdrawn.data!.snapshot).toEqual(record.snapshot);expect(withdrawn.data!.record_hash).toBe(record.record_hash);
 expect((await page.request.get(`/api/consent-document?record=${record.id}&download=1`)).status()).toBe(200);
 await page.reload();await expect(consent.locator('.status-pill')).toHaveText('Retirado');
 await consent.scrollIntoViewIfNeeded();await page.screenshot({path:`.local/qa/consent-card-${info.project.name}.png`});
 expect(errors).toEqual([]);
 if(info.project.name==='consent-desktop'){
  // Ignored, synthetic account only, for a separate interactive CLI inspection.
  writeFileSync('.local/consent-qa.json',JSON.stringify({email:owner.email,password:owner.password,base:owner.base,student,location:owner.location}),{mode:0o600});
  await page.context().storageState({path:'.local/consent-qa-state.json'});
 }
 await owner.db.auth.signOut();
});

test('photo consent, gallery upload, 72h access and early deletion preserve attendance',async({page},info)=>{
 const owner=await academy(),session=randomUUID(),student=randomUUID();
 expect((await owner.db.rpc('save_student',{p_org:owner.org.id,p_location:owner.location,p_id:student,p_name:'Alumno sintético',p_discipline:'Judo',p_grade:'Blanco',p_active:true})).error).toBeNull();
 expect((await owner.db.rpc('save_session',{p_org:owner.org.id,p_location:owner.location,p_id:session,p_title:'Clase sintética',p_discipline:'Judo',p_local_start:'2026-10-17T18:00',p_duration:60,p_status:'scheduled'})).error).toBeNull();
 expect((await owner.db.rpc('record_attendance',{p_session:session,p_student:student,p_present:true})).error).toBeNull();
 await page.addInitScript(()=>{Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:()=>Promise.reject(new DOMException('Denied for test','NotAllowedError'))});});
 await login(page,owner,`${owner.base}/classes/${session}`);
 const photos=page.locator('#class-photos');await photos.getByRole('button',{name:'Usar cámara',exact:true}).click();
 await expect(page.getByRole('dialog')).toBeVisible();await expect(page.getByRole('dialog').getByRole('alert')).toContainText('No hemos podido abrir la cámara');
 await expect(page.getByRole('button',{name:'Usar cámara del dispositivo',exact:true})).toBeVisible();await page.getByRole('button',{name:'Cerrar cámara'}).click();
 const bytes=await sharp({create:{width:800,height:600,channels:3,background:'#2946cf'}}).jpeg().withMetadata().toBuffer();
 await photos.getByLabel('Imagen privada',{exact:true}).setInputFiles({name:'synthetic-photo.jpg',mimeType:'image/jpeg',buffer:bytes});await expect(photos.locator('.photo-selection')).toBeVisible();
 expect((await owner.db.from('stored_objects').select('id').eq('session_id',session)).data).toHaveLength(0);
 await photos.getByRole('button',{name:'Guardar foto',exact:true}).click();await expect(photos.getByRole('status')).toContainText('Foto guardada');await expect(photos.locator('.private-photos img')).toBeVisible();
 const file=(await owner.db.from('stored_objects').select('id,expires_at,created_at').eq('session_id',session).eq('status','ready').single()).data!;
 // Compare server timestamps: the PC and hosted database can have clock skew.
 const retention=(new Date(file.expires_at).getTime()-new Date(file.created_at).getTime())/3600000;expect(retention).toBeGreaterThanOrEqual(72);expect(retention).toBeLessThanOrEqual(72+90/3600);
 const response=await page.request.get(`/api/files/${file.id}`);expect(response.status()).toBe(200);expect(response.headers()['cache-control']).toContain('no-store');expect((await sharp(await response.body()).metadata()).exif).toBeUndefined();
 mkdirSync('.local/qa',{recursive:true});await photos.scrollIntoViewIfNeeded();await page.screenshot({path:`.local/qa/class-photo-${info.project.name}.png`});
 page.once('dialog',dialog=>dialog.accept());await photos.getByRole('button',{name:'Eliminar foto',exact:true}).click();await expect(photos.locator('.private-photos img')).toHaveCount(0);
 expect((await page.request.get(`/api/files/${file.id}`)).status()).toBe(400);
 expect((await owner.db.from('attendance_records').select('student_id').eq('session_id',session)).data).toHaveLength(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await owner.db.auth.signOut();
});

test('camera captures locally, stops all tracks and waits for explicit upload',async({page},info)=>{
 test.skip(info.project.name!=='consent-desktop','Chromium synthetic camera, not a physical iPhone camera test.');
 const owner=await academy(),session=randomUUID();
 expect((await owner.db.rpc('save_session',{p_org:owner.org.id,p_location:owner.location,p_id:session,p_title:'Clase cámara sintética',p_discipline:'Judo',p_local_start:'2026-10-17T19:00',p_duration:60,p_status:'scheduled'})).error).toBeNull();
 await page.addInitScript(()=>{const original=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async constraints=>{const stream=await original(constraints);Object.assign(window,{testCameraTracks:stream.getTracks()});return stream;};});
 await login(page,owner,`${owner.base}/classes/${session}`);const photos=page.locator('#class-photos');await photos.getByRole('button',{name:'Usar cámara',exact:true}).click();
 await expect(page.getByRole('button',{name:'Tomar foto',exact:true})).toBeEnabled();
 await page.getByRole('button',{name:'Tomar foto',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(photos.locator('.photo-selection img')).toBeVisible();
 expect(await page.evaluate(()=>(window as unknown as {testCameraTracks:MediaStreamTrack[]}).testCameraTracks.every(track=>track.readyState==='ended'))).toBe(true);
 expect((await owner.db.from('stored_objects').select('id').eq('session_id',session)).data).toHaveLength(0);
 await photos.getByRole('button',{name:'Guardar foto',exact:true}).click();await expect(photos.getByRole('status')).toContainText('Foto guardada');
 expect((await owner.db.from('stored_objects').select('id').eq('session_id',session).eq('status','ready')).data).toHaveLength(1);
 await owner.db.auth.signOut();
});
