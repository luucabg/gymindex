'use client';
import {useState} from 'react';
import {privateCopy,tr} from '@/content/private-app';
import type {Locale} from '@/content/public-site';
export function StockPaymentMethod({locale}:{locale:Locale}){
 const [method,setMethod]=useState('cash'),t=privateCopy[locale];
 return <><label>{t.method}<select name="method" value={method} onChange={e=>setMethod(e.target.value)}><option value="cash">{t.cash}</option><option value="transfer">{t.transfer}</option><option value="external_card">{tr(locale,'Tarjeta cobrada fuera de gymindex','Card charged outside gymindex','Cartão cobrado fora do gymindex')}</option></select></label>
 {method==='external_card'&&<><label>{tr(locale,'Referencia del justificante','Receipt reference','Referência do comprovativo')}<input name="reference" required minLength={3} maxLength={120} aria-describedby="external-card-hint" autoComplete="off"/></label><small id="external-card-hint">{tr(locale,'Copia la referencia del pago o reembolso ya realizado en tu terminal o proveedor. No escribas números de tarjeta. Este registro no realiza un cargo.','Copy the reference of the payment or refund already completed on your terminal or provider. Do not enter card numbers. This record does not charge a card.','Copie a referência do pagamento ou reembolso já realizado no seu terminal ou fornecedor. Não introduza números de cartão. Este registo não efetua uma cobrança.')}</small></>}
 </>;
}
