// Public merchant details are supplied by the owner, outside the source repository.
export function businessDetails(env=process.env){
 const name=env.BUSINESS_LEGAL_NAME?.trim(),taxId=env.BUSINESS_TAX_ID?.trim(),address=env.BUSINESS_ADDRESS?.trim(),email=env.SUPPORT_EMAIL?.trim();
 if(env.BUSINESS_DETAILS_CONFIRMED!=='true'||!name||!taxId||!address||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return null;
 return{name,taxId,address,email};
}
