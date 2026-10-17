// Run only after the dedicated gymindex sandbox identity is verified.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {parseEnv} from 'node:util';
import {sandboxStripe} from '../src/lib/payments/stripe.ts';
const file='.env.stripe.local';
const configuration=parseEnv(await readFile(file,'utf8'));
// Never fall back to a key inherited from another account, service file or shell.
const {stripe}=await sandboxStripe({APP_ENV:'development',SAAS_PAYMENTS_PROVIDER:'stripe_sandbox',STRIPE_SECRET_KEY:configuration.STRIPE_SECRET_KEY,STRIPE_EXPECTED_ACCOUNT_ID:configuration.STRIPE_EXPECTED_ACCOUNT_ID});
const values={};
for(const [name,interval,amount] of [['MONTH_BASE','month',4900],['MONTH_EXTRA','month',2900],['YEAR_BASE','year',49000],['YEAR_EXTRA','year',29000]]){
 const lookup=`gymindex_v1_${name.toLowerCase()}`;
 const found=await stripe.prices.list({lookup_keys:[lookup],limit:1});
 const price=found.data[0]||await stripe.prices.create({currency:'eur',unit_amount:amount,recurring:{interval},lookup_key:lookup,product_data:{name:name.endsWith('BASE')?'gymindex first location':'gymindex additional location',metadata:{application:'gymindex'}},metadata:{application:'gymindex'}},{idempotencyKey:lookup});
 if(price.livemode||!price.active||price.currency!=='eur'||price.unit_amount!==amount||price.recurring?.interval!==interval||price.recurring.interval_count!==1||price.metadata.application!=='gymindex')throw new Error('Sandbox price mismatch');
 values[`STRIPE_PRICE_${name}`]=price.id;
}
let portal;
if(configuration.STRIPE_PORTAL_CONFIGURATION){
 portal=await stripe.billingPortal.configurations.retrieve(configuration.STRIPE_PORTAL_CONFIGURATION);
}else{
 const configs=await stripe.billingPortal.configurations.list({limit:100});
 portal=configs.data.find(c=>c.metadata?.application==='gymindex')||await stripe.billingPortal.configurations.create({features:{invoice_history:{enabled:true},payment_method_update:{enabled:true},subscription_cancel:{enabled:true,mode:'at_period_end'}},metadata:{application:'gymindex'}},{idempotencyKey:'gymindex-portal-v1'});
}
if(portal.livemode||!portal.active||portal.metadata?.application!=='gymindex'||!portal.features.invoice_history.enabled||!portal.features.payment_method_update.enabled||!portal.features.subscription_cancel.enabled||portal.features.subscription_cancel.mode!=='at_period_end')throw new Error('Sandbox portal mismatch');
values.STRIPE_PORTAL_CONFIGURATION=portal.id;
const output=Object.entries({...configuration,...values}).map(([key,value])=>{
 if(/[\r\n"\\]/.test(value))throw new Error(`Unsupported format for ${key}`);
 return `${key}="${value}"`;
}).join('\n')+'\n';
await writeFile(`${file}.tmp`,output,{mode:0o600});
await rename(`${file}.tmp`,file);
console.log('Precios y portal de sandbox preparados. Identificadores guardados localmente. No se ha creado ningún cobro.');
