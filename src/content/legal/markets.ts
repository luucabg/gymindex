import type {AcademyCountry} from '../../lib/geography.ts';
import type {Locale} from '../public-site';

export const gdprUrl='https://eur-lex.europa.eu/eli/reg/2016/679/oj';
export const euConsumerUrl='https://europa.eu/youreurope/citizens/consumers/shopping/returns/index_en.htm';
export const euAuthoritiesUrl='https://www.edpb.europa.eu/contact/contact-dpas_en';

const eu=(authority:string,url:string,law='Regulation (EU) 2016/679 (GDPR)')=>({region:'EU' as const,authority,url,law});

// Establishment is used for subscription information. A photo is governed by its own venue.
export const markets={
 ES:eu('Agencia Española de Protección de Datos (AEPD)','https://www.aepd.es','Reglamento (UE) 2016/679 (RGPD) y Ley Orgánica 3/2018 (LOPDGDD)'),
 IE:eu('Data Protection Commission (DPC)','https://www.dataprotection.ie','Regulation (EU) 2016/679 (GDPR) and Data Protection Act 2018'),
 DE:eu('Datenschutzkonferenz (DSK)','https://www.datenschutzkonferenz-online.de/datenschutzaufsichtsbehoerden.html','Verordnung (EU) 2016/679 (DSGVO) und Bundesdatenschutzgesetz (BDSG)'),
 PT:eu('Comissão Nacional de Proteção de Dados (CNPD)','https://www.cnpd.pt','Regulamento (UE) 2016/679 (RGPD) e Lei n.º 58/2019'),
 FR:eu('Commission nationale de l’informatique et des libertés (CNIL)','https://www.cnil.fr'),
 PL:eu('Urząd Ochrony Danych Osobowych (UODO)','https://uodo.gov.pl'),
 IT:eu('Garante per la protezione dei dati personali','https://www.garanteprivacy.it'),
 NL:eu('Autoriteit Persoonsgegevens','https://autoriteitpersoonsgegevens.nl'),
 AT:eu('Österreichische Datenschutzbehörde','https://www.dsb.gv.at'),
 BE:eu('Autorité de protection des données / Gegevensbeschermingsautoriteit','https://www.autoriteprotectiondonnees.be'),
 BG:eu('Комисия за защита на личните данни','https://www.cpdp.bg'),
 HR:eu('Agencija za zaštitu osobnih podataka (AZOP)','https://azop.hr'),
 CY:eu('Commissioner for Personal Data Protection','https://www.dataprotection.gov.cy'),
 CZ:eu('Úřad pro ochranu osobních údajů','https://uoou.gov.cz'),
 DK:eu('Datatilsynet','https://www.datatilsynet.dk'),
 EE:eu('Andmekaitse Inspektsioon','https://www.aki.ee'),
 FI:eu('Tietosuojavaltuutetun toimisto','https://tietosuoja.fi'),
 GR:eu('Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα','https://www.dpa.gr'),
 HU:eu('Nemzeti Adatvédelmi és Információszabadság Hatóság','https://www.naih.hu'),
 LV:eu('Datu valsts inspekcija','https://www.dvi.gov.lv'),
 LT:eu('Valstybinė duomenų apsaugos inspekcija','https://vdai.lrv.lt'),
 LU:eu('Commission nationale pour la protection des données (CNPD)','https://cnpd.public.lu'),
 MT:eu('Information and Data Protection Commissioner','https://idpc.org.mt'),
 RO:eu('Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal','https://www.dataprotection.ro'),
 SK:eu('Úrad na ochranu osobných údajov Slovenskej republiky','https://dataprotection.gov.sk'),
 SI:eu('Informacijski pooblaščenec','https://www.ip-rs.si'),
 SE:eu('Integritetsskyddsmyndigheten (IMY)','https://www.imy.se'),
 BR:{region:'BR',authority:'Agência Nacional de Proteção de Dados (ANPD)',url:'https://www.gov.br/anpd',law:'Lei nº 13.709/2018 (LGPD)'},
 GE:{region:'GE',authority:'სახელმწიფო აუდიტის სამსახური (State Audit Office of Georgia)',url:'https://pdp.sao.ge/en',law:'საქართველოს კანონი პერსონალურ მონაცემთა დაცვის შესახებ (Law of Georgia on Personal Data Protection, 2023, as amended)'},
 GB:{region:'GB',authority:'Information Commissioner’s Office (ICO)',url:'https://ico.org.uk',law:'UK GDPR and Data Protection Act 2018, as amended'},
 US:{region:'US',authority:'Federal Trade Commission (FTC)',url:'https://www.ftc.gov',law:'Applicable federal, state and local privacy laws'},
 MX:{region:'MX',authority:'Secretaría Anticorrupción y Buen Gobierno',url:'https://www.gob.mx/buengobierno',law:'Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP)'},
 CO:{region:'CO',authority:'Superintendencia de Industria y Comercio (SIC)',url:'https://www.sic.gov.co',law:'Ley 1581 de 2012 y Decreto 1074 de 2015'},
 AR:{region:'AR',authority:'Agencia de Acceso a la Información Pública (AAIP)',url:'https://www.argentina.gob.ar/aaip/datospersonales',law:'Ley 25.326 de Protección de los Datos Personales'},
} as const satisfies Record<AcademyCountry,{region:string;authority:string;url:string;law:string}>;

// Part of the accepted 2026-12-28-r2 annex. Version further changes separately.
export function marketAdvice(locale:Locale,code:AcademyCountry){
 const t=(es:string,en:string,pt:string)=>({es,en,pt})[locale];
 switch(markets[code].region){
  case 'EU':return {
   contract:t('En los contratos de servicios a distancia con consumidores, el plazo general de desistimiento es de 14 días desde la contratación. Hay excepciones. El uso profesional de la academia no da por sí solo este derecho.','Consumers generally have 14 days from conclusion of a distance service contract to withdraw. Exceptions apply. Professional academy use alone does not confer this right.','Nos contratos de serviços à distância com consumidores, o prazo geral de livre resolução é de 14 dias após a contratação. Há exceções. O uso profissional da academia não confere este direito por si só.'),
   biometric:t('Justifica la necesidad frente a la lista manual. Documenta una base del artículo 6 y una excepción del artículo 9 del RGPD. Revisa las condiciones nacionales y realiza la evaluación de impacto antes de un tratamiento de alto riesgo.','Justify why manual attendance is insufficient. Document an Article 6 basis and an Article 9 exception under the GDPR. Check national requirements and assess the impact before high-risk processing.','Justifique a necessidade face à lista manual. Documente uma base do artigo 6.º e uma exceção do artigo 9.º do RGPD. Reveja os requisitos nacionais e avalie o impacto antes de um tratamento de alto risco.'),
   transfers:t('Antes de transferir datos fuera del EEE, identifica destinos, proveedores y el mecanismo aplicable del capítulo V del RGPD.','Identify destinations, providers and the applicable GDPR Chapter V mechanism before transferring data outside the EEA.','Antes de transferir dados para fora do EEE, identifique destinos, prestadores e o mecanismo aplicável do capítulo V do RGPD.')
  };
  case 'GB':return {
   contract:t('Distingue la suscripción profesional de un servicio contratado a distancia por un consumidor. Comprueba el plazo de cancelación, normalmente de 14 días para este último, y las excepciones.','Separate the business subscription from distance services bought by consumers. Check the cancellation period, generally 14 days for the latter, and exceptions.','Distinga a assinatura profissional dos serviços à distância para consumidores. Confirme o prazo de cancelamento, em regra 14 dias para estes últimos, e as exceções.'),
   biometric:t('Aplica el UK GDPR y la Data Protection Act 2018. Documenta la base ordinaria, la condición para datos de categoría especial y la evaluación de impacto según las orientaciones del ICO.','Under the UK GDPR and Data Protection Act 2018, record your lawful basis, special category condition and impact assessment in line with ICO guidance.','Aplique o UK GDPR e a Data Protection Act 2018. Documente a base legal, a condição para categorias especiais e a avaliação de impacto segundo as orientações do ICO.'),
   transfers:t('Comprueba si hay una transferencia restringida desde el Reino Unido y documenta la decisión de adecuación o garantía que corresponda.','Check for restricted transfers from the UK and record the applicable adequacy decision or safeguards.','Verifique as transferências restritas a partir do Reino Unido e registe a adequação ou as garantias aplicáveis.')
  };
  case 'US':return {
   contract:t('Comprueba el estado del cliente y el de cada sede. Revisa los requisitos de renovación automática, cancelación y contratos de gimnasios antes de ofrecer membresías.','Check the customer’s state and each venue’s state. Review automatic renewal, cancellation and health club contract requirements before offering memberships.','Confirme o estado do cliente e de cada unidade. Verifique as regras de renovação automática, cancelamento e contratos de ginásios antes de oferecer planos.'),
   biometric:t('Exige revisión estatal y local. En Illinois, comprueba los avisos escritos, la autorización previa y la política pública de conservación y destrucción conforme a BIPA. Usa un documento local revisado.','Review state and local rules. In Illinois, check written notices, prior release and the public retention and destruction policy under BIPA. Use a locally reviewed document.','Reveja as regras estaduais e locais. No Illinois, confirme os avisos escritos, a autorização prévia e a política pública de conservação e destruição da BIPA. Use um documento revisto localmente.'),
   transfers:t('Identifica proveedores, categorías divulgadas y restricciones estatales antes de comunicar datos a terceros.','Check providers, disclosed categories and state restrictions before sharing data with third parties.','Identifique os prestadores, as categorias divulgadas e as restrições estaduais antes de comunicar dados a terceiros.')
  };
  case 'BR':return {
   contract:t('Si aplica el Código de Defensa del Consumidor a una compra a distancia, revisa el derecho de arrepentimiento de siete días del artículo 49.','Where Brazil’s Consumer Defence Code applies to a distance purchase, check the seven-day withdrawal right in Article 49.','Quando o Código de Defesa do Consumidor se aplicar à compra à distância, verifique o direito de arrependimento de sete dias do artigo 49.'),
   biometric:t('La LGPD trata la biometría vinculada a una persona como dato sensible. Comprueba el artículo 11, el interés superior del menor y el permiso específico y destacado cuando se use consentimiento.','Under the LGPD, linked biometric data are sensitive. Check Article 11, children’s best interests and specific, prominent consent when relying on consent.','Na LGPD, biometria vinculada a uma pessoa é dado sensível. Verifique o artigo 11, o melhor interesse do menor e o consentimento específico e destacado quando essa for a base.'),
   transfers:t('Identifica el mecanismo de transferencia internacional que corresponde según la LGPD y la normativa de la ANPD.','Identify the international transfer mechanism under the LGPD and ANPD rules.','Identifique o mecanismo de transferência internacional conforme a LGPD e a regulamentação da ANPD.')
  };
  case 'GE':return {
   contract:t('Facilita información clara en georgiano antes de contratar. Para consumidores, revisa el derecho de desistimiento en los contratos a distancia y sus excepciones.','Provide clear information in Georgian before the contract. For consumers, check the right to withdraw from distance contracts and the exceptions.','Apresente informação clara em georgiano antes do contrato. Para consumidores, verifique o direito de resolução de contratos à distância e as exceções.'),
   biometric:t('Documenta por escrito la necesidad, la finalidad y las garantías según el artículo 9. Si la lista manual cumple la finalidad de forma proporcionada, mantén la biometría desactivada.','Record necessity, purpose and safeguards in writing under Article 9. Keep recognition off when manual attendance meets the purpose proportionately.','Documente por escrito a necessidade, a finalidade e as garantias do artigo 9.º. Mantenha a biometria desligada se a lista manual cumprir a finalidade de forma proporcional.'),
   transfers:t('Revisa la base de cada transferencia internacional y si requiere autorización antes de enviar datos.','Check the basis for each international transfer and whether approval is needed before sending data.','Verifique a base de cada transferência internacional e se é necessária autorização antes do envio.')
  };
  case 'MX':return {
   contract:t('Si aplica la Ley Federal de Protección al Consumidor, informa de importe, frecuencia y fecha de cargos recurrentes. Revisa el aviso de renovación con al menos cinco días naturales y el mecanismo de cancelación inmediata del artículo 76 Bis.','Where Mexico’s consumer law applies, disclose recurring amounts, frequency and dates. Check the renewal notice at least five calendar days in advance and immediate cancellation mechanism under Article 76 Bis.','Se a lei mexicana de consumo for aplicável, informe o valor, a frequência e as datas das cobranças. Verifique o aviso de renovação com pelo menos cinco dias corridos e o cancelamento imediato do artigo 76 Bis.'),
   biometric:t('Entrega el aviso de privacidad y explica cómo ejercer los derechos ARCO. Evalúa el carácter sensible de los datos. Si son sensibles y se usa consentimiento, debe ser expreso y por escrito mediante un mecanismo válido.','Provide a privacy notice and explain ARCO rights. Assess sensitivity. When relying on consent for sensitive data, obtain express written consent using a valid method.','Apresente o aviso de privacidade e explique os direitos ARCO. Avalie a sensibilidade dos dados. Quando usar consentimento para dados sensíveis, obtenha autorização expressa e escrita por meio válido.'),
   transfers:t('Distingue el tratamiento por un encargado de las transferencias a terceros. Revisa el aviso, el consentimiento exigible y las excepciones.','Distinguish processing by a service provider from third-party transfers. Check the notice, required consent and exceptions.','Distinga o tratamento por um prestador das transferências a terceiros. Reveja o aviso, o consentimento exigível e as exceções.')
  };
  case 'CO':return {
   contract:t('Si se aplica el artículo 47 de la Ley 1480, el retracto en servicios puede ejercerse en cinco días hábiles desde el contrato. Comprueba las excepciones, incluido el inicio con acuerdo del consumidor.','Where Law 1480 Article 47 applies, consumers can withdraw from a service contract within five working days of conclusion. Check exceptions, including performance begun with the consumer’s agreement.','Quando se aplica o artigo 47 da Lei 1480, o prazo de retratação para serviços é de cinco dias úteis desde o contrato. Verifique as exceções, incluindo o início com acordo do consumidor.'),
   biometric:t('La Ley 1581 considera sensibles los datos biométricos. Explica que responder es opcional, conserva la autorización explícita cuando proceda y ofrece asistencia manual sin penalización.','Law 1581 treats biometric data as sensitive. Explain that providing them is optional, retain explicit authorisation where applicable and offer manual attendance without penalty.','A Lei 1581 considera os dados biométricos sensíveis. Explique que o fornecimento é facultativo, guarde a autorização explícita quando aplicável e ofereça a lista manual sem penalização.'),
   transfers:t('Distingue la transmisión a un encargado de la transferencia a otro responsable. Documenta el contrato, el destino y las garantías aplicables.','Distinguish transmission to a processor from a transfer to another controller. Document the contract, destination and applicable safeguards.','Distinga a transmissão a um operador da transferência para outro responsável. Documente o contrato, o destino e as garantias aplicáveis.')
  };
  case 'AR':return {
   contract:t('En los contratos de consumo a distancia, revisa el derecho de revocación del artículo 1110 del Código Civil y Comercial, con un plazo general de diez días y excepciones legales.','For distance consumer contracts, check the right to revoke under Civil and Commercial Code Article 1110, generally within ten days, subject to statutory exceptions.','Em contratos de consumo à distância, verifique a revogação do artigo 1110 do Código Civil e Comercial, em regra no prazo de dez dias, com exceções legais.'),
   biometric:t('Explica qué rasgos se extraen y si permiten inferir datos sensibles. Comprueba los límites de la Ley 25.326, la necesidad y la validez del consentimiento antes de tomar imágenes.','Explain which features are extracted and whether they can reveal sensitive data. Review Law 25.326, necessity and validity of consent before capturing images.','Explique quais os traços extraídos e se podem revelar dados sensíveis. Verifique a Lei 25.326, a necessidade e a validade do consentimento antes da recolha.'),
   transfers:t('Antes de transferir datos al extranjero, revisa el nivel de protección del destino y la garantía o excepción que permita el envío conforme al artículo 12.','Before transferring data abroad, review the destination’s protection and the safeguard or exception permitting transfer under Article 12.','Antes da transferência internacional, reveja a proteção do destino e a garantia ou exceção que permite o envio segundo o artigo 12.')
  };
 }
}
