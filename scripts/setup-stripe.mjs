// Run only after the dedicated gymindex sandbox identity is verified.
import {appendFile} from 'node:fs/promises';
import {sandboxStripe} from '../src/lib/payments/stripe.ts';
try{process.loadEnvFile('.env.local');}catch{}
const {stripe}=await sandboxStripe();
const values={};
for(const [name,interval,amount] of [['MONTH_BASE','month',4900],['MONTH_EXTRA','month',2900],['YEAR_BASE','year',49000],['YEAR_EXTRA','year',29000]]){
 const lookup=`gymindex_v1_${name.toLowerCase()}`;
 const found=await stripe.prices.list({lookup_keys:[lookup],limit:1});
 const price=found.data[0]||await stripe.prices.create({currency:'eur',unit_amount:amount,recurring:{interval},lookup_key:lookup,product_data:{name:name.endsWith('BASE')?'gymindex first location':'gymindex additional location',metadata:{application:'gymindex'}},metadata:{application:'gymindex'}},{idempotencyKey:lookup});
 if(price.livemode||price.currency!=='eur'||price.unit_amount!==amount||price.recurring?.interval!==interval)throw new Error('Sandbox price mismatch');
 values[`STRIPE_PRICE_${name}`]=price.id;
}
if(!process.env.STRIPE_PORTAL_CONFIGURATION){
 const configs=await stripe.billingPortal.configurations.list({limit:100});
 const configuration=configs.data.find(c=>c.metadata?.application==='gymindex')||await stripe.billingPortal.configurations.create({features:{invoice_history:{enabled:true},payment_method_update:{enabled:true},subscription_cancel:{enabled:true,mode:'at_period_end'}},metadata:{application:'gymindex'}},{idempotencyKey:'gymindex-portal-v1'});
 values.STRIPE_PORTAL_CONFIGURATION=configuration.id;
}
await appendFile('.env.local','\n'+Object.entries(values).map(([k,v])=>`${k}=${v}`).join('\n')+'\n');
console.log('Precios y portal de sandbox preparados. Identificadores guardados localmente. No se ha creado ningún cobro.');
