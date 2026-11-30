import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import {PDFDocument, rgb, type PDFFont} from 'pdf-lib';
import {tr} from '../../content/private-app.ts';
import type {Locale} from '../../content/public-site.ts';
import {beltName, beltPaint, beltPreset, degreeText, isBjj} from '../../lib/belts.ts';
import type {Database} from '../../lib/db/database.types.ts';

type DiplomaRow = Database['public']['Functions']['graduation_diploma']['Returns'][number];
type Diploma = Omit<DiplomaRow, 'grade_color'> & {grade_color: string | null};
type BeltLayer = {x: number; y: number; width: number; height: number; color: string};
let fontBytes: Promise<Buffer[]> | undefined;

export function graduationBelt({grade, grade_color, discipline, degrees}: Pick<Diploma, 'grade' | 'grade_color' | 'discipline' | 'degrees'>) {
  const width = 320;
  const height = 34;
  const preset = beltPreset(grade);
  const color = beltPaint(grade, grade_color);
  const layers: BeltLayer[] = [{x: 0, y: 0, width, height, color}];
  const bjj = isBjj(discipline);

  if (bjj && preset?.group === 'senior') {
    const accent = preset.accent;
    if (accent) {
      const segment = width / 9;
      for (let index = 1; index < 9; index += 2) {
        layers.push({x: index * segment, y: 0, width: segment, height, color: accent});
      }
    }
    return {width, height, layers};
  }

  if (preset?.accent) {
    layers.push({x: 0, y: 12, width, height: 10, color: preset.accent});
  }
  if (bjj) {
    const black = preset?.key === 'black';
    const tabWidth = 100;
    const tabEnd = width - 18;
    const tabStart = tabEnd - tabWidth;
    layers.push({x: tabStart, y: 0, width: tabWidth, height, color: black ? '#ad2835' : '#20262e'});

    if (black) {
      const edging = '#f1ede6';
      layers.push({x: tabStart, y: 0, width: 2.5, height, color: edging});
      layers.push({x: tabEnd - 2.5, y: 0, width: 2.5, height, color: edging});
    }
    const marks = Math.max(0, Math.min(20, degrees));
    const slotWidth = (tabWidth - 12) / Math.max(black ? 6 : 4, marks);
    const stripeWidth = Math.min(4, slotWidth * .46);
    for (let index = 0; index < marks; index++) {
      const centre = tabEnd - 6 - slotWidth * (index + .5);
      layers.push({x: centre - stripeWidth / 2, y: 3, width: stripeWidth, height: height - 6, color: '#ffffff'});
    }
  }
  return {width, height, layers};
}

export function graduationDiplomaCopy(record: Diploma, locale: Locale) {
  const t = (es: string, en: string, pt: string) => tr(locale, es, en, pt);
  const rankName = beltName(record.grade, locale);
  const belt = beltPreset(record.grade);
  const colourName = rankName.toLocaleLowerCase(locale);
  const portugueseColour = colourName.replace(/\b(branc|pret|amarel|rox|castanh|vermelh|cinzent)o\b/g, '$1a').replace(' / ', ' e ');
  const rank = belt ? t(`Cinturón ${colourName}`, `${rankName} belt`, `Faixa ${portugueseColour}`) : rankName;
  return {
    title: t('Diploma de graduación', 'Graduation diploma', 'Diploma de graduação'),
    recipientLabel: t('Otorgado a', 'Awarded to', 'Atribuído a'),
    promotionLabel: t('Por su ascenso a', 'For promotion to', 'Pela sua promoção a'),
    level: record.degrees > 0 ? `${rank} (${degreeText(record.degrees, locale)})` : rank,
    instructorLabel: t('Profesor que concedió el ascenso', 'Instructor who awarded the promotion', 'Professor que atribuiu a graduação'),
    issuer: t('Diploma emitido por la academia', 'Diploma issued by the academy', 'Diploma emitido pela academia'),
    date: new Intl.DateTimeFormat(locale, {dateStyle: 'long', timeZone: 'UTC'}).format(new Date(`${record.effective_on}T12:00:00Z`)),
  };
}

export async function graduationDiploma(record: Diploma, locale: Locale) {
  const copy = graduationDiplomaCopy(record, locale);
  const document = await PDFDocument.create();
  document.setTitle(copy.title);
  document.setAuthor(record.academy);
  document.setLanguage({es: 'es-ES', en: 'en-GB', pt: 'pt-PT'}[locale]);
  document.registerFontkit(fontkit);
  fontBytes ??= Promise.all(['NotoSans-Regular.ttf', 'NotoSansGeorgian-Regular.ttf']
    .map(name => readFile(join(process.cwd(), 'src', 'assets', 'fonts', name))));
  const fonts = await Promise.all((await fontBytes).map(bytes => document.embedFont(bytes, {subset: true})));
  const coverage = fonts.map(font => new Set(font.getCharacterSet()));

  const pageWidth = 841.89;
  const pageHeight = 595.28;
  const page = document.addPage([pageWidth, pageHeight]);
  const centre = pageWidth / 2;
  const ink = rgb(.12, .17, .22);
  const blue = rgb(.16, .26, .75);
  const muted = rgb(.28, .33, .39);
  const line = rgb(.79, .82, .87);

  function textRuns(value: string) {
    const runs: {font: PDFFont; text: string}[] = [];
    for (const character of value) {
      const fontIndex = coverage.findIndex(points => points.has(character.codePointAt(0)!));
      if (fontIndex < 0) throw new Error('diploma_unsupported_character');
      const font = fonts[fontIndex];
      const last = runs.at(-1);
      if (last?.font === font) last.text += character;
      else runs.push({font, text: character});
    }
    return runs;
  }

  function centred(value: string, x: number, y: number, maximumWidth: number, size: number, color = ink) {
    const runs = textRuns(value.normalize('NFC').trim().replace(/\s+/gu, ' '));
    const width = runs.reduce((total, run) => total + run.font.widthOfTextAtSize(run.text, size), 0);
    const scale = width > maximumWidth ? maximumWidth / width : 1;
    const fontSize = size * scale;
    let left = x - width * scale / 2;
    for (const run of runs) {
      page.drawText(run.text, {x: left, y, size: fontSize, font: run.font, color});
      left += run.font.widthOfTextAtSize(run.text, fontSize);
    }
  }

  function paint(hex: string) {
    const [r, g, b] = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
    return rgb(r, g, b);
  }

  page.drawRectangle({x: 26, y: 26, width: pageWidth - 52, height: pageHeight - 52, borderColor: line, borderWidth: .8});
  page.drawRectangle({x: 35, y: 35, width: pageWidth - 70, height: pageHeight - 70, borderColor: line, borderWidth: .45});
  page.drawRectangle({x: centre - 22, y: 531, width: 44, height: 3, color: blue});
  centred(record.academy, centre, 495, 675, 21);
  centred(copy.title, centre, 437, 675, 39);
  centred(copy.recipientLabel, centre, 392, 630, 15, muted);
  centred(record.student_name, centre, 340, 675, 38);
  centred(copy.promotionLabel, centre, 292, 630, 15, muted);

  centred(copy.level, centre, 251, 665, 30, blue);
  centred(record.discipline, centre, 218, 645, 17);
  const belt = graduationBelt(record);
  const beltX = centre - belt.width / 2;
  const beltY = 171;
  for (const layer of belt.layers) {
    page.drawRectangle({x: beltX + layer.x, y: beltY + belt.height - layer.y - layer.height,
      width: layer.width, height: layer.height, color: paint(layer.color)});
  }
  page.drawRectangle({x: beltX, y: beltY + belt.height - 3, width: belt.width, height: 3, color: rgb(1, 1, 1), opacity: .17});
  page.drawRectangle({x: beltX, y: beltY, width: belt.width, height: 3, color: ink, opacity: .12});
  page.drawRectangle({x: beltX, y: beltY, width: belt.width, height: belt.height, borderColor: muted, borderOpacity: .6, borderWidth: .6});
  for (const inset of [2, belt.height - 2]) {
    page.drawLine({start: {x: beltX + 5, y: beltY + inset}, end: {x: beltX + belt.width - 5, y: beltY + inset},
      color: muted, opacity: .46, thickness: .45, dashArray: [1.2, 1.8]});
  }

  const left = centre - 177;
  const right = centre + 177;
  centred(record.professor, left, 136, 304, 19);
  centred(copy.date, right, 136, 304, 17);
  page.drawLine({start: {x: left - 124, y: 124}, end: {x: left + 124, y: 124}, color: line, thickness: .7});
  page.drawLine({start: {x: right - 124, y: 124}, end: {x: right + 124, y: 124}, color: line, thickness: .7});
  centred(copy.instructorLabel, left, 104, 304, 10, muted);
  centred(record.location, right, 104, 304, 11, muted);
  centred(copy.issuer, centre, 62, 652, 9, muted);
  return document.save();
}
