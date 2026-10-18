import type Stripe from 'stripe';

// A session that is complete may still be collecting payment. Never replace it.
export async function checkoutDecision(stripe:Stripe,session:Stripe.Checkout.Session,operation:string,replace:boolean,options:Stripe.RequestOptions={},live=false){
 if(session.livemode!==live||session.metadata?.gymindex_operation!==operation)throw new Error('checkout_assignment_conflict');
 if(session.status==='complete')throw new Error('confirmation_pending');
 if(session.status==='open'&&replace){
  try{session=await stripe.checkout.sessions.expire(session.id,{},options);}
  catch{session=await stripe.checkout.sessions.retrieve(session.id,{},options);}
  if(session.livemode!==live||session.metadata?.gymindex_operation!==operation||session.status!=='expired')throw new Error('confirmation_pending');
 }
 if(session.status==='expired')return {expired:true as const};
 if(session.status!=='open'||!session.url)throw new Error('invalid_session');
 return {expired:false as const,url:session.url};
}
