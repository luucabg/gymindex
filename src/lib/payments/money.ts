export function parseAmount(value:string){
 if(!/^\d{1,7}([.,]\d{1,2})?$/.test(value.trim()))throw new Error("invalid_amount");
 const [whole,fraction=""]=value.trim().replace(",",".").split(".");
 const amount=Number(whole)*100+Number(fraction.padEnd(2,"0"));
 if(!Number.isSafeInteger(amount)||amount<1||amount>10_000_000)throw new Error("invalid_amount");return amount;
}
export function formatMoney(amount:number,locale:string){return new Intl.NumberFormat(locale,{style:"currency",currency:"EUR"}).format(amount/100);}
export function csvCell(value:unknown){const text=String(value??"");const safe=/^[\s]*[=+@\-\t\r]/.test(text)?`'${text}`:text;return `"${safe.replaceAll('"','""')}"`;}
