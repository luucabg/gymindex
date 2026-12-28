import {expect,test} from '@playwright/test';

for (const [locale,trial,student,noCard] of [
  ['es','Probar 7 días gratis','Soy alumno','Sin tarjeta.'],
  ['en','Try 7 days free','I am a student','No card needed.'],
  ['pt','Experimentar 7 dias grátis','Sou aluno','Sem cartão.'],
]) {
  test(`Academy trial and student access are separate and reachable in ${locale}`,async({page})=>{
    const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
    await page.setViewportSize({width:320,height:844});
    await page.goto(`/${locale}`);
    const hero=page.locator('.hero-copy'),start=hero.getByRole('link',{name:trial,exact:true});
    await expect(start).toBeInViewport({ratio:1});
    await expect(start).toHaveAttribute('href',`/${locale}/register`);
    await expect(hero.locator('.hero-price')).toContainText(noCard);
    await expect(hero.locator('.hero-price')).toContainText('49');
    await expect(hero.getByRole('link',{name:student,exact:true})).toHaveCount(0);
    expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await start.click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/register$`));
    await expect(page.locator('input[name=email]')).toBeVisible();
    await expect(page.locator('input[autocomplete=new-password]')).toBeVisible();
    await expect(page.locator('.auth-area-choice a[aria-current=page]')).toHaveAttribute('href',new RegExp('area%3Dmanage'));
    await page.goBack();
    const header=page.getByRole('banner');
    await header.locator('.menu-toggle').click();
    await header.getByRole('link',{name:student,exact:true}).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/login\\?next=%2F${locale}%2Ftraining$`));
    await expect(page.locator('.auth-area-choice a[aria-current=page]')).toHaveText(student);
    await expect(page.locator('input[autocomplete=current-password]')).toBeVisible();
    const register=page.locator('.auth-links a').last();
    await expect(register).toHaveAttribute('href',`/${locale}/register?next=%2F${locale}%2Ftraining`);
    expect(errors).toEqual([]);
  });
}

test('Mobile navigation dismisses outside, by Escape and after following a section',async({page})=>{
  await page.setViewportSize({width:390,height:844});await page.goto('/es');
  const header=page.getByRole('banner'),menu=header.locator('.menu-toggle');
  await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');
  await expect(header.getByRole('link',{name:'Soy alumno',exact:true})).toBeVisible();
  await page.mouse.click(5,700);await expect(menu).toHaveAttribute('aria-expanded','false');
  await menu.click();await page.keyboard.press('Escape');await expect(menu).toBeFocused();
  await menu.click();await header.getByRole('link',{name:'Precios',exact:true}).click();
  await expect(menu).toHaveAttribute('aria-expanded','false');await expect(page).toHaveURL(/#planes$/);
});

test('Trial conditions and included features are explicit without starting payments',async({page})=>{
  const paymentRequests:string[]=[];
  page.on('request',r=>{if(/\/api\/(square|stripe)\//.test(r.url()))paymentRequests.push(r.url());});
  await page.goto('/es');const pricing=page.locator('#planes');
  await expect(pricing.locator('.pricing-trial-note')).toContainText('sin tarjeta');
  const included=pricing.locator('.pricing-included');
  await expect(included.getByRole('listitem')).toHaveText(['Cuentas de alumno, clases y grados','Asistencia manual y fotos de clase','Cuotas y registro de pagos','Inventario y gestión de varias sedes']);
  await expect(page.locator('main')).not.toContainText(/en preparación|pendientes de activación/i);
  await pricing.getByRole('button',{name:'Añadir una sede',exact:true}).click();
  await expect(pricing.locator('.price-amount .sr-only')).toContainText('78');
  await pricing.getByRole('button',{name:'Anual',exact:true}).click();
  await expect(pricing.locator('.price-amount .sr-only')).toContainText('780');
  await expect(pricing.locator('.annual-savings-card')).toContainText('156');
  const trial=page.locator('.faq-list details').filter({has:page.getByText('¿Necesito tarjeta para probarlo?',{exact:true})});
  await expect(trial).toHaveAttribute('open');await expect(trial).toContainText('No hay ningún cobro automático');
  await page.getByText('¿Qué incluye la asistencia?',{exact:true}).click();
  await expect(page.locator('.faq-list details[open]')).toContainText('La demo simula la revisión de coincidencias de reconocimiento facial.');
  await page.getByText('¿Y si mis alumnos ya han pagado en otra plataforma?',{exact:true}).click();
  await expect(page.locator('.faq-list details[open]')).toContainText('debes detener la renovación');
  expect(paymentRequests).toEqual([]);
});

test('Demo navigation labels stay separated on the narrowest mobile screen',async({page})=>{
  await page.setViewportSize({width:320,height:844});
  for(const locale of ['es','en','pt']){
    await page.goto(`/${locale}`);await page.evaluate(()=>document.fonts.ready);
    const rects=await page.locator('.preview-tab-short').evaluateAll(elements=>elements.map(e=>{
      const range=document.createRange();range.selectNodeContents(e);const r=range.getBoundingClientRect();
      return {text:e.textContent,left:r.left,right:r.right,top:r.top,bottom:r.bottom};
    }));
    const cramped=rects.flatMap((a,i)=>rects.slice(i+1).filter(b=>Math.abs(a.top-b.top)<2&&b.left>=a.left&&b.left-a.right<4).map(b=>[a.text,b.text]));
    expect(cramped,locale).toEqual([]);
  }
});

test('Production search previews cover public pages and keep sign-in private',async({page,baseURL})=>{
  const production=baseURL==='https://gymindex.app';
  const privateRules=['nofollow','noindex'];
  const publicRules=production?['follow','index','max-image-preview:large']:privateRules;
  for(const path of ['/es','/es/control-cuotas-academias','/es/login']){
    const response=await page.goto(path);
    expect(response?.status()).toBe(200);
    const robots=page.locator('meta[name=robots]');
    await expect(robots).toHaveCount(1);
    const rules=(await robots.getAttribute('content'))?.split(',').map(rule=>rule.trim()).sort();
    expect(rules,path).toEqual(path==='/es/login'?privateRules:publicRules);
    if(production&&path!=='/es/login'){
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href','https://gymindex.app'+path);
    }
  }
});
