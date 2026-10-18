export type DocumentLanguage='es'|'en'|'pt'|'pt-BR'|'de'|'ka';
export function isDocumentLanguage(value:string):value is DocumentLanguage{return ['es','en','pt','pt-BR','de','ka'].includes(value);}
export function documentText(language:DocumentLanguage,es:string,en:string,pt:string,de:string,ka:string,ptBR=pt){return {es,en,pt,'pt-BR':ptBR,de,ka}[language];}
export type ConsentJurisdiction={country:'ES'|'IE'|'DE'|'PT'|'BR'|'GE'|'OTHER';countryName?:string;authority?:string};
export const defaultDocumentLanguage={ES:'es',IE:'en',DE:'de',PT:'pt',BR:'pt-BR',GE:'ka',OTHER:'en'} as const;
export const consentAuthorities={ES:'Agencia Española de Protección de Datos (AEPD), https://www.aepd.es',IE:'Data Protection Commission (DPC), https://www.dataprotection.ie',PT:'Comissão Nacional de Proteção de Dados (CNPD), https://www.cnpd.pt',BR:'Agência Nacional de Proteção de Dados (ANPD), https://www.gov.br/anpd',GE:'სახელმწიფო აუდიტის სამსახური (State Audit Office of Georgia), https://sao.ge'} as const;
export function documentCountryName(language:DocumentLanguage,country:string){
 // Some mobile/browser ICU builds fall back to English for Georgian DisplayNames.
 const ka:Record<string,string>={ES:'ესპანეთი',IE:'ირლანდია',DE:'გერმანია',PT:'პორტუგალია',BR:'ბრაზილია',GE:'საქართველო'};
 return language==='ka'&&Object.hasOwn(ka,country)?ka[country]:new Intl.DisplayNames([language],{type:'region'}).of(country)||country;
}
export function jurisdictionText(language:DocumentLanguage,j:ConsentJurisdiction){
 if(j.country==='OTHER')throw new Error('local_legal_text_required');
 if(j.country==='DE'&&!j.authority?.trim())throw new Error('local_authority_required');
 const law={ES:'Reglamento (UE) 2016/679 (RGPD); Ley Orgánica 3/2018 (LOPDGDD)',IE:'Regulation (EU) 2016/679 (GDPR); Data Protection Act 2018',DE:'Verordnung (EU) 2016/679 (DSGVO); Bundesdatenschutzgesetz (BDSG)',PT:'Regulamento (UE) 2016/679 (RGPD); Lei n.º 58/2019',BR:'Lei n.º 13.709/2018 (LGPD)',GE:'საქართველოს კანონი პერსონალურ მონაცემთა დაცვის შესახებ (Law of Georgia on Personal Data Protection, 2023, as amended)'}[j.country];
 const country=documentCountryName(language,j.country);
 const authority=j.country==='DE'?j.authority!.trim():consentAuthorities[j.country];
 return documentText(language,`8. País de la sede y reclamaciones\nPaís de esta sede: ${country}. Marco de protección de datos: ${law}. Autoridad de referencia para esta sede: ${authority}. Esto no limita tu derecho a reclamar ante otra autoridad competente. El idioma de este documento no cambia la legislación aplicable.`,
 `8. Location country and complaints\nThis location is in ${country}. Data protection framework: ${law}. Reference supervisory authority for this location: ${authority}. This does not limit your right to complain to another competent authority. The language of this document does not change the applicable law.`,
 `8. País da unidade e reclamações\nPaís desta unidade: ${country}. Quadro de proteção de dados: ${law}. Autoridade de referência desta unidade: ${authority}. Isto não limita o direito de reclamar a outra autoridade competente. O idioma deste documento não altera a legislação aplicável.`,
 `8. Standortland und Beschwerden\nDieser Standort befindet sich in ${country}. Datenschutzrechtlicher Rahmen: ${law}. Zuständige Aufsichtsbehörde für diesen Standort: ${authority}. Ihr Recht, sich bei einer anderen zuständigen Aufsichtsbehörde zu beschweren, bleibt unberührt. Die Sprache dieses Dokuments ändert das anwendbare Recht nicht.`,
 `8. ფილიალის ქვეყანა და საჩივრები\nფილიალის ქვეყანა: ${country}. მონაცემთა დაცვის სამართლებრივი ჩარჩო: ${law}. ამ ფილიალისთვის მითითებული საზედამხედველო ორგანო: ${authority}. ეს არ ზღუდავს სხვა უფლებამოსილი ორგანოსთვის მიმართვის უფლებას. დოკუმენტის ენა არ ცვლის მოქმედ კანონმდებლობას.`);
}
