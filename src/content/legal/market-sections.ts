import type {Locale} from '../public-site';
import type {LegalDocument} from './documents.ts';
import {marketAdvice,markets} from './markets.ts';

// Revision 2026-12-28-r2. Everyone accepts the same annex. Selection is a reading aid.
export function marketSections(locale:Locale,document:LegalDocument){
 if(document==='cookies'||document==='notice')return [];
 const t=(es:string,en:string,pt:string)=>({es,en,pt})[locale];
 const headings={
  terms:t('País de contratación y derechos de consumo','Country of establishment and consumer rights','País de contratação e direitos do consumidor'),
  privacy:t('Identificación y derechos por territorio','Identification and local rights','Identificação e direitos por território'),
  processing:t('Condiciones para los envíos de datos','Conditions for data transfers','Condições para a transferência de dados')
 };
 const introductions={
  terms:t('La academia declara el país donde está establecida y comprueba los requisitos de cada sede antes de incorporar alumnos. La contratación queda sujeta a las restricciones de suministro directo e indirecto aplicables. La suscripción profesional no habilita por sí misma cobros a alumnos ni reconocimiento facial. Se respetan los derechos obligatorios del consumidor, incluidos los de su residencia habitual cuando proceda. Los plazos siguientes solo se aplican si se cumplen los requisitos legales.',
   'The academy declares where it is established and checks each venue’s requirements before registering students. Applicable direct and indirect supply restrictions apply. A business subscription alone does not enable student payments or facial recognition. Mandatory consumer rights are preserved, including those of the consumer’s habitual residence where applicable. The following periods apply only if the legal conditions are met.',
   'A academia declara onde está estabelecida e verifica as condições de cada local antes de registar alunos. Aplicam-se as restrições de fornecimento direto e indireto. A subscrição profissional por si só não ativa cobranças a alunos nem reconhecimento facial. São preservados os direitos obrigatórios do consumidor, incluindo os da residência habitual quando aplicáveis. Os prazos seguintes dependem do cumprimento dos requisitos legais.'),
  privacy:t('Puedes registrar la asistencia de forma manual. La academia debe explicar el tratamiento antes de pedir un permiso separado. Debe atender tu retirada, comprobar la representación de menores y abstenerse de identificar personas si no puede justificarlo. Una firma no habilita el reconocimiento facial. Estas comprobaciones corresponden al responsable de cada sede.',
   'Manual attendance is available. The academy must explain processing before requesting separate permission, honour withdrawal, verify representation of children and refrain from identification if it cannot justify it. Signing does not activate facial recognition. The controller for each location is responsible for these checks.',
   'A chamada manual está disponível. A academia deve explicar o tratamento antes de pedir autorização separada, respeitar a retirada, verificar a representação de menores e abster-se de identificar pessoas se não puder justificar esse uso. A assinatura não ativa o reconhecimento facial. Estas verificações cabem ao responsável de cada local.'),
  processing:t('La academia identificará el origen y el destino de cada flujo, incluido el acceso remoto. Antes de transferir datos, las partes documentarán la instrucción y la garantía aplicables y comprobarán las transferencias posteriores. Si falta una condición necesaria, el envío quedará suspendido. Las siguientes comprobaciones forman parte de estas instrucciones.',
   'The academy will identify the origin and destination of each flow, including remote access. The parties will document instructions and safeguards and check onward transfers before any transfer. A transfer must be suspended if a required condition is missing. The following checks form part of these instructions.',
   'A academia identificará a origem e o destino de cada fluxo, incluindo o acesso remoto. As partes documentarão instruções e garantias e verificarão transferências posteriores antes de transferir dados. Se faltar uma condição necessária, o envio será suspenso. As seguintes verificações integram estas instruções.')
 };
 const regions=[
  ['ES',t('Unión Europea','European Union','União Europeia')],['GB',t('Reino Unido','United Kingdom','Reino Unido')],
  ['US',t('Estados Unidos','United States','Estados Unidos')],['BR',t('Brasil','Brazil','Brasil')],
  ['GE',t('Georgia','Georgia','Geórgia')],['MX',t('México','Mexico','México')],
  ['CO',t('Colombia','Colombia','Colômbia')],['AR','Argentina']
 ] as const;
 const field=({terms:'contract',privacy:'biometric',processing:'transfers'} as const)[document];
 return [
  {title:headings[document],paragraphs:[introductions[document]]},
  ...regions.map(([code,title])=>({title,region:markets[code].region,paragraphs:[marketAdvice(locale,code)[field]]}))
 ];
}
