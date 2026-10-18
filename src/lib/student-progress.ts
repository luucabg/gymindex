import type {Locale} from '../content/public-site';
export function trainingHours(minutes:number,locale:Locale){return new Intl.NumberFormat(locale,{maximumFractionDigits:1}).format(minutes/60);}
// Colours aid scanning; the actual grade label is always visible. No ranking rules are inferred.
export function beltColor(grade:string){
 const value=grade.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 if(/\b(black|negro|negra|preta|preto)\b/.test(value))return '#303842';
 if(/\b(brown|marron|castanho|marrom)\b/.test(value))return '#94704c';
 if(/\b(purple|morado|morada|roxa|roxo)\b/.test(value))return '#9066b3';
 if(/\b(blue|azul)\b/.test(value))return '#4784ca';
 if(/\b(green|verde)\b/.test(value))return '#4c8b72';
 if(/\b(orange|naranja|laranja)\b/.test(value))return '#d99350';
 if(/\b(yellow|amarillo|amarilla|amarela|amarelo)\b/.test(value))return '#d7bc5f';
 if(/\b(red|rojo|roja|vermelha|vermelho)\b/.test(value))return '#bb6868';
 if(/\b(white|blanco|blanca|branca|branco)\b/.test(value))return '#dce2ec';
 return '#9aa8bc';
}
