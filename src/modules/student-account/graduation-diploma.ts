import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import fontkit from '@pdf-lib/fontkit';
import {PDFDocument, rgb, type PDFFont} from 'pdf-lib';
import {tr} from '../../content/private-app.ts';
import type {Locale} from '../../content/public-site.ts';
import {beltName, beltPaint, beltPreset, degreeText} from '../../lib/belts.ts';
import type {Database} from '../../lib/db/database.types.ts';

type Diploma = Database['public']['Functions']['graduation_diploma']['Returns'][number];
let fontBytes: Promise<Buffer[]> | undefined;

export function graduationDiplomaCopy(record: Diploma, locale: Locale) {
  const t = (es: string, en: string, pt: string) => tr(locale, es, en, pt);
  const rankName = beltName(record.grade, locale);
  const belt = beltPreset(record.grade);
  const colourName = rankName.toLocaleLowerCase(locale);
  const rank = belt ? t(`Cinturón ${colourName}`, `${rankName} belt`, `Faixa ${colourName}`) : rankName;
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
  const beltColor = beltPaint(record.grade, record.grade_color);
  const accent = beltPreset(record.grade)?.accent;
  page.drawRectangle({x: centre - 82, y: 190, width: 164, height: 8, color: paint(beltColor), borderColor: line, borderWidth: .65});
  if (accent) page.drawRectangle({x: centre - 35, y: 191, width: 70, height: 6, color: paint(accent)});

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
