export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[c]!);

type Detail = readonly [label: string, value: string];
export type EmailContent = {
  locale: string;
  origin: string;
  title: string;
  preview?: string;
  illustration?: "team" | "access" | "letter" | "calendar" | "document";
  body: string;
  details?: Detail[];
  code?: string;
  caption?: string;
  button?: string;
  link?: string;
  footer?: string;
};

const table = 'role="presentation" border="0" cellpadding="0" cellspacing="0"';
const font = "Manrope,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const wrap = "word-wrap:break-word;word-break:break-word;overflow-wrap:anywhere";
const lines = (text: string) => escapeHtml(text).replace(/\r?\n/g, "<br>");

function detailsBlock(rows: Detail[]) {
  const cells = rows.map(([label, value], i) => {
    const rule = i ? "border-top:1px solid #dfe4ee;" : "";
    return `<tr>
      <td class="label" width="36%" valign="top" style="${rule}padding:13px 10px 13px 0;font:14px/21px ${font};color:#546173;${wrap}">${escapeHtml(label)}</td>
      <td class="value" align="right" style="${rule}padding:13px 0;font:600 15px/21px ${font};color:#172130;${wrap}">${escapeHtml(value)}</td>
    </tr>`;
  }).join("");
  return `<table ${table} width="100%" style="table-layout:fixed"><tr><td style="padding-top:22px">
    <table ${table} width="100%" bgcolor="#f4f6fb" style="table-layout:fixed;border-radius:12px"><tr>
      <td style="padding:2px 18px"><table ${table} width="100%" style="table-layout:fixed">${cells}</table></td>
    </tr></table>
  </td></tr></table>`;
}

function codeBlock(code: string) {
  // One text node keeps the digits together when copied, including leading zeroes.
  return `<table ${table} width="100%" style="table-layout:fixed"><tr><td style="padding-top:24px">
    <table ${table} width="100%" bgcolor="#eef2ff" style="table-layout:fixed;border-radius:12px"><tr>
      <td align="center" style="padding:20px 0"><code dir="ltr" style="display:inline-block;font:700 32px/40px 'Courier New',monospace;color:#2038a7;letter-spacing:5px;padding-left:5px;user-select:all;${wrap}">${escapeHtml(code)}</code></td>
    </tr></table>
  </td></tr></table>`;
}

function action(button: string, link: string) {
  return `<table ${table} class="action"><tr><td style="padding-top:26px">
    <table ${table} width="100%"><tr><td align="center" bgcolor="#2946cf" style="border-radius:10px;mso-padding-alt:15px 24px">
      <a href="${escapeHtml(link)}" style="display:block;padding:15px 24px;font:700 16px/22px ${font};background-color:#2946cf;border-radius:10px;color:#ffffff;text-decoration:none;${wrap}">${escapeHtml(button)}<span aria-hidden="true">&nbsp;&nbsp;&#8594;</span></a>
    </td></tr></table>
  </td></tr></table>`;
}

// All content and the action work with images and embedded styles disabled.
export function emailLayout({
  locale, origin, title, preview, illustration = "letter", body, details, code, caption, button, link, footer,
}: EmailContent) {
  const images = escapeHtml(new URL(origin).origin) + "/images";
  return `<!doctype html>
<html lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light"><meta name="x-apple-disable-message-reformatting">
  <title>${escapeHtml(title)}</title>
  <style>
    a:focus-visible{outline:3px solid #172130;outline-offset:3px}
    a:hover{background-color:#2038a7!important}
    @media only screen and (max-width:520px) {
      .outside{padding:14px 10px!important}
      .inside{padding:12px 22px 26px!important}
      .brand{padding-left:22px!important}
      h1{font-size:27px!important;line-height:33px!important;letter-spacing:-.7px!important}
      .action{width:100%!important}
      .action a{padding:15px 10px!important}
      .label,.value{display:block!important;width:auto!important;text-align:left!important}
      .label{padding:11px 0 2px!important}
      .value{padding:0 0 11px!important;border-top:0!important}
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f4f5f7;color:#172130;font-family:${font};-webkit-text-size-adjust:100%">
  <div aria-hidden="true" style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escapeHtml(preview || title)}${"&#847;&zwnj;&nbsp;".repeat(24)}</div>
  <table ${table} width="100%" bgcolor="#f4f5f7" style="table-layout:fixed"><tr><td align="center" class="outside" style="padding:36px 12px">
    <!--[if mso]><table ${table} width="592"><tr><td><![endif]-->
    <table ${table} width="100%" bgcolor="#ffffff" style="width:100%;max-width:592px;table-layout:fixed;border-radius:20px;border:1px solid #e4e7ed;border-collapse:separate">
      <tr><td>
        <table ${table} width="100%" style="table-layout:fixed"><tr>
          <td class="brand" valign="middle" style="padding:24px 4px 24px 40px">
            <img src="${images}/email-logo.png" width="144" alt="gymindex" style="display:block;width:100%;max-width:144px;height:auto;color:#172130;font:700 20px/32px ${font};border:0">
          </td>
          <td width="49%" align="right" valign="top"><img src="${images}/email-${illustration}.png" width="289" alt="" style="display:block;width:100%;height:auto;border-radius:0 19px 0 0;border:0"></td>
        </tr></table>
      </td></tr>
      <tr><td class="inside" align="left" style="padding:8px 40px 36px;${wrap}">
        <h1 style="margin:0;font:700 33px/39px ${font};letter-spacing:-1.1px;color:#15202e;text-wrap:balance;${wrap}">${escapeHtml(title)}</h1>
        <p style="margin:14px 0 0;font:16px/25px ${font};color:#384555;${wrap}">${lines(body)}</p>
        ${code ? codeBlock(code) : ""}
        ${details?.length ? detailsBlock(details) : ""}
        ${caption ? `<p style="margin:18px 0 0;font:15px/23px ${font};color:#384555;${wrap}">${lines(caption)}</p>` : ""}
        ${link && button ? action(button, link) : ""}
        ${footer ? `<table ${table} width="100%" style="table-layout:fixed"><tr><td style="padding-top:28px">
          <p style="margin:0;padding-top:18px;border-top:1px solid #e5e9ef;color:#566374;font:14px/21px ${font};${wrap}">${lines(footer)}</p>
        </td></tr></table>` : ""}
      </td></tr>
    </table>
    <!--[if mso]></td></tr></table><![endif]-->
    <div style="padding-top:20px;font:600 13px/20px ${font};color:#626e7e">gymindex.app</div>
  </td></tr></table>
</body></html>`.replace(/^[ \t]+$/gm, "");
}

export function renderMail(content: EmailContent, subject = content.title) {
  const { locale, title, body, details, code, caption, button, link, footer } = content;
  const text = [
    title, body,
    code && `${locale === "en" ? "Code" : "Código"}: ${code}`,
    details?.map(([label, value]) => `${label}: ${value}`).join("\n"),
    caption, link && button && `${button}: ${link}`, footer,
  ].filter(Boolean).join("\n\n");
  return { subject, html: emailLayout(content), text };
}
