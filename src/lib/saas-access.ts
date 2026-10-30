type AccessAccount={status:string;trial_ends_at?:string|null;pilot_ends_at?:string|null;current_period_end?:string|null;payment_grace_ends_at?:string|null};

export function complimentaryAccess(account:AccessAccount){
 return account.status==='pilot'&&account.pilot_ends_at==='infinity';
}

export function saasWritable(account:AccessAccount,now=Date.now()){
 const expires=account.status==='trialing'?account.trial_ends_at:account.status==='pilot'?account.pilot_ends_at:account.status==='active'?account.current_period_end:account.status==='past_due'?account.payment_grace_ends_at:null;
 return expires==='infinity'||Boolean(expires&&Date.parse(expires)>now);
}
