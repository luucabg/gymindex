import {test,expect} from '@playwright/test';
import {academy,login} from './fixtures';

// An explicit opt-in is required because this test sends one actual invitation.
test('hosted invitation is accepted by Resend and its sensitive payload is erased',async({page})=>{
 const recipient=process.env.E2E_MAIL_RECIPIENT;
 test.skip(!recipient,'Real delivery requires an explicitly authorised recipient.');
 if(!['lucabenidze@gmail.com','lucabenidze2@gmail.com'].includes(recipient!))throw new Error('Recipient is outside the authorised test list');
 const owner=await academy();await login(page,owner,`${owner.base}/team`);
 const form=page.locator('form').filter({has:page.locator('input[value="invite"]')});
 await form.getByLabel('Correo electrónico',{exact:true}).fill(recipient!);
 await form.getByRole('combobox',{name:'Rol',exact:true}).selectOption('instructor');
 await form.getByRole('checkbox',{name:'Sede sintética',exact:true}).check();
 await form.getByRole('button',{name:'Invitar a una persona',exact:true}).click();
 await expect(form.getByRole('status')).toContainText('Invitación enviada');
 const job=await owner.admin.from('email_outbox').select('id,status,provider_id,payload').eq('organization_id',owner.org.id).eq('recipient',recipient).single();
 expect(job.error).toBeNull();expect(job.data?.status).toBe('sent');expect(!!job.data?.provider_id).toBe(true);expect(job.data?.payload).toEqual({});
 // Delivery is visible without exposing the erased invitation token.
 const states=await owner.db.rpc('invitation_delivery',{p_org:owner.org.id});expect(states.error).toBeNull();
 expect(['sent','delivered']).toContain(states.data?.[0]?.delivery);
 const headings=await page.locator('table').last().getByRole('columnheader').count();
 expect(await page.locator('table').last().getByRole('row').last().getByRole('cell').count()).toBe(headings);
 await owner.db.auth.signOut();
});
