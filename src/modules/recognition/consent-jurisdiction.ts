export type DocumentLanguage='es'|'en'|'pt'|'de';
export function isDocumentLanguage(value:string):value is DocumentLanguage{return ['es','en','pt','de'].includes(value);}
export function documentText(language:DocumentLanguage,es:string,en:string,pt:string,de:string){return {es,en,pt,de}[language];}
export type ConsentJurisdiction={country:'ES'|'IE'|'DE'|'OTHER';countryName?:string;authority?:string};
export const defaultDocumentLanguage={ES:'es',IE:'en',DE:'de',OTHER:'en'} as const;
export function jurisdictionText(language:DocumentLanguage,j:ConsentJurisdiction){
 if(!['ES','IE','DE'].includes(j.country))throw new Error('local_legal_text_required');
 if(j.country==='DE'&&!j.authority?.trim())throw new Error('local_authority_required');
 const law={ES:'Reglamento (UE) 2016/679 (RGPD); Ley Orgánica 3/2018 (LOPDGDD)',IE:'Regulation (EU) 2016/679 (GDPR); Data Protection Act 2018',DE:'Verordnung (EU) 2016/679 (DSGVO); Bundesdatenschutzgesetz (BDSG)'}[j.country as 'ES'|'IE'|'DE'];
 const country=new Intl.DisplayNames([language],{type:'region'}).of(j.country);
 const authority=j.country==='ES'?'Agencia Española de Protección de Datos (AEPD), https://www.aepd.es':j.country==='IE'?'Data Protection Commission (DPC), https://www.dataprotection.ie':j.authority!.trim();
 return documentText(language,`8. País de la sede y reclamaciones\nPaís de esta sede: ${country}. Marco de protección de datos: ${law}. Autoridad de referencia para esta sede: ${authority}. Esto no limita tu derecho a reclamar ante otra autoridad competente. El idioma de este documento no cambia la legislación aplicable.`,
 `8. Location country and complaints\nThis location is in ${country}. Data protection framework: ${law}. Reference supervisory authority for this location: ${authority}. This does not limit your right to complain to another competent authority. The language of this document does not change the applicable law.`,
 `8. País da unidade e reclamações\nPaís desta unidade: ${country}. Quadro de proteção de dados: ${law}. Autoridade de referência desta unidade: ${authority}. Isto não limita o direito de reclamar a outra autoridade competente. O idioma deste documento não altera a legislação aplicável.`,
 `8. Standortland und Beschwerden\nDieser Standort befindet sich in ${country}. Datenschutzrechtlicher Rahmen: ${law}. Zuständige Aufsichtsbehörde für diesen Standort: ${authority}. Ihr Recht, sich bei einer anderen zuständigen Aufsichtsbehörde zu beschweren, bleibt unberührt. Die Sprache dieses Dokuments ändert das anwendbare Recht nicht.`);
}
