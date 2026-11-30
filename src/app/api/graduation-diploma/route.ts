import type {NextRequest} from 'next/server';
import {isLocale} from '@/content/public-site';
import {tr} from '@/content/private-app';
import {apiError, apiUser, uuid} from '@/lib/auth/api';
import {escapeHtml} from '@/lib/mail/template';
import {graduationBelt, graduationDiploma, graduationDiplomaCopy} from '@/modules/student-account/graduation-diploma';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const privateHeaders = {'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff'};

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const student = params.get('student') ?? '';
  const history = Number(params.get('history'));
  const language = params.get('locale') ?? '';
  const locale = isLocale(language) ? language : 'es';
  const missing = () => new Response(tr(locale, 'Diploma no disponible.', 'Diploma unavailable.', 'Diploma indisponível.'), {
    status: 404, headers: privateHeaders,
  });

  try {
    const {db} = await apiUser(request, false);
    if (!uuid(student) || !Number.isSafeInteger(history) || history < 1) return missing();
    const {data: record, error} = await db.rpc('graduation_diploma', {p_student: student, p_history: history}).maybeSingle();
    if (error) throw new Error('diploma_lookup_failed');
    if (!record) return missing();
    // The browser can use system fonts for names outside the fonts embedded in the PDF.
    const pdf = await graduationDiploma(record, locale).catch((error: unknown) => {
      if (error instanceof Error && error.message === 'diploma_unsupported_character') return null;
      throw error;
    });
    if (!pdf) {
      const content = graduationDiplomaCopy(record, locale);
      const belt = graduationBelt(record);
      const beltLayers = belt.layers.map(({x, y, width, height, color}) => {
        const left = x / belt.width * 100;
        const top = y / belt.height * 100;
        return `<span style="left:${left}%;top:${top}%;width:${width / belt.width * 100}%;height:${height / belt.height * 100}%;background:${color}"></span>`;
      }).join('');
      const print = tr(locale, 'Imprimir o guardar como PDF', 'Print or save as PDF', 'Imprimir ou guardar como PDF');
      return new Response(`<!doctype html><html lang="${locale}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <title>${escapeHtml(content.title)}</title>
      <style>
        body {font:16px system-ui,sans-serif;color:#202a33;margin:24px;text-align:center}
        main {max-width:850px;border:3px double #c9d1da;padding:clamp(16px,5vw,56px);margin:20px auto;overflow-wrap:anywhere;box-sizing:border-box}
        h1 {font-size:clamp(26px,5vw,46px)} h2 {font-size:clamp(23px,4vw,38px)} h3 {color:#2946cf;font-size:clamp(20px,4vw,30px)}
        .diploma-belt {width:min(100%,426px);aspect-ratio:${belt.width}/${belt.height};margin:12px auto 14px;position:relative;overflow:hidden;border:1px solid #8a939f;box-sizing:border-box;print-color-adjust:exact;-webkit-print-color-adjust:exact}
        .diploma-belt span {position:absolute}
        .diploma-belt::before {content:'';position:absolute;inset:0;z-index:1;box-shadow:inset 0 3px #ffffff2b,inset 0 -3px #202a331e}
        .diploma-belt::after {content:'';position:absolute;inset:2px 5px;border-block:1px dashed #5a667780}
        footer {font-size:13px;margin-top:32px} button {font:inherit;color:white;background:#2946cf;border:0;border-radius:8px;padding:12px 18px;min-height:44px;cursor:pointer}
        @page {size:A4 landscape;margin:12mm}
        @media print {
          body {margin:0} button {display:none} main {margin:0;max-width:none;padding:7mm 10mm;break-inside:avoid}
          h1 {font-size:28pt;margin:3mm 0 5mm} h2 {font-size:23pt;margin:3mm 0} h3 {font-size:18pt;margin:3mm 0}
          p {margin:2.5mm 0} footer {margin-top:6mm}
        }
      </style>
      <button type="button" onclick="window.print()">${escapeHtml(print)}</button>
      <main>
        <p dir="auto">${escapeHtml(record.academy)}</p>
        <h1>${escapeHtml(content.title)}</h1>
        <p>${escapeHtml(content.recipientLabel)}</p>
        <h2 dir="auto">${escapeHtml(record.student_name)}</h2>
        <p>${escapeHtml(content.promotionLabel)}</p>
        <h3 dir="auto">${escapeHtml(content.level)}</h3>
        <p dir="auto">${escapeHtml(record.discipline)}</p>
        <div class="diploma-belt" aria-hidden="true">${beltLayers}</div>
        <p><bdi>${escapeHtml(record.professor)}</bdi><br>${escapeHtml(content.instructorLabel)}</p>
        <p><time datetime="${escapeHtml(record.effective_on)}">${escapeHtml(content.date)}</time><br><bdi>${escapeHtml(record.location)}</bdi></p>
        <footer>${escapeHtml(content.issuer)}</footer>
      </main></html>`, {headers: {...privateHeaders, 'Content-Type': 'text/html; charset=utf-8'}});
    }
    return new Response(Uint8Array.from(pdf), {
      headers: {
        ...privateHeaders,
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="gymindex-diploma-${history}.pdf"`,
      },
    });
  } catch (error) {
    if (error instanceof Error && ['unauthorized', 'not_configured'].includes(error.message)) return apiError(error);
    return new Response(tr(locale, 'No se ha podido generar el diploma.', 'The diploma could not be generated.', 'Não foi possível gerar o diploma.'), {
      status: 503, headers: privateHeaders,
    });
  }
}
