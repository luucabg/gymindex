export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[c]!);

type Detail = readonly [label: string, value: string];
export type EmailContent = {
  locale: string;
  origin: string;
  title: string;
  preview?: string;
  body: string;
  details?: Detail[];
  code?: string;
  caption?: string;
  button?: string;
  link?: string;
  footer?: string;
};

const table = 'role="presentation" border="0" cellpadding="0" cellspacing="0"';
const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const wrap = "word-wrap:break-word;word-break:break-word;overflow-wrap:anywhere";
const lines = (text: string) => escapeHtml(text).replace(/\r?\n/g, "<br>");

function detailsBlock(rows: Detail[]) {
  const cells = rows.map(([label, value], i) => {
    const rule = i ? "border-top:1px solid #e6e9ef;" : "";
    return `<tr>
      <td class="label" width="36%" valign="top" style="${rule}padding:13px 10px 13px 0;font:14px/21px ${font};color:#546175;${wrap}">${escapeHtml(label)}</td>
      <td class="value" align="right" style="${rule}padding:13px 0;font:600 15px/21px ${font};font-variant-numeric:tabular-nums;color:#14203a;${wrap}">${escapeHtml(value)}</td>
    </tr>`;
  }).join("");
  return `<table ${table} width="100%" style="table-layout:fixed"><tr><td style="padding-top:24px">
    <table ${table} width="100%" class="details" style="table-layout:fixed;border-top:1px solid #d5dce7;border-bottom:1px solid #d5dce7">${cells}</table>
  </td></tr></table>`;
}

function codeBlock(code: string) {
  // A single, selectable text node preserves leading zeroes in the clipboard.
  return `<table ${table} width="100%" style="table-layout:fixed"><tr><td style="padding-top:24px">
    <table ${table} width="100%" class="digits" bgcolor="#eef2ff" style="table-layout:fixed;border-radius:8px"><tr>
      <td align="center" style="padding:20px 0"><code dir="ltr" style="display:inline-block;font:700 34px/42px 'SFMono-Regular',Consolas,'Courier New',monospace;color:#1c36ad;letter-spacing:7px;padding-left:7px;user-select:all;${wrap}">${escapeHtml(code)}</code></td>
    </tr></table>
  </td></tr></table>`;
}

function action(button: string, link: string) {
  return `<table ${table} class="action"><tr><td style="padding-top:28px">
    <table ${table} width="100%"><tr><td align="center" bgcolor="#2845d2" style="border-radius:8px;mso-padding-alt:14px 26px">
      <a href="${escapeHtml(link)}" style="display:block;padding:14px 26px;font:600 16px/22px ${font};background-color:#2845d2;border-radius:8px;color:#ffffff;text-decoration:none;${wrap}">${escapeHtml(button)}</a>
    </td></tr></table>
  </td></tr></table>`;
}

// Essential content and actions must work without stylesheets, fonts or images.
export function emailLayout({
  locale, origin, title, preview, body, details, code, caption, button, link, footer,
}: EmailContent) {
  const images = escapeHtml(new URL(origin).origin) + "/images";
  return `<!doctype html>
<html lang="${escapeHtml(locale)}">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">
  <meta name="x-apple-disable-message-reformatting">
  <title>${escapeHtml(title)}</title>
  <style>
    :root{color-scheme:light dark;supported-color-schemes:light dark}
    table,td{mso-table-lspace:0pt;mso-table-rspace:0pt}
    a:focus-visible{outline:3px solid #14203a;outline-offset:4px}
    a:hover{background-color:#1832b2!important}
    @media only screen and (max-width:560px) {
      .outside{padding:16px 10px!important}
      .inside{padding:28px 22px 30px!important}
      .brand{padding-left:22px!important;width:48%!important}
      .brand img{max-width:125px!important}
      .art{width:48%!important}
      .art img{height:76px!important}
      h1{font-size:25px!important;line-height:31px!important;letter-spacing:-.7px!important}
      .action{width:100%!important}
      .action a{padding:14px 10px!important}
      code{font-size:28px!important;letter-spacing:4px!important;padding-left:4px!important}
      .label,.value{display:block!important;width:auto!important;text-align:left!important}
      .label{padding:11px 0 2px!important}
      .value{padding:0 0 11px!important;border-top:0!important}
      .foot{padding:20px 22px!important}
    }
    @media (prefers-color-scheme:dark) {
      body,.sheet{background-color:#101520!important}
      .message{background-color:#1b2230!important}
      .foot,.digits{background-color:#222c40!important}
      h1,.value{color:#f4f6fc!important}
      .copy{color:#d7deee!important}
      .note,.label,.foot{color:#bcc8df!important}
      .label,.value,.details,.foot{border-color:#3e485d!important}
      code{color:#b6c8ff!important}
      a:focus-visible{outline-color:#bbcdff!important}
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f1f3f8;color:#14203a;font-family:${font};-webkit-text-size-adjust:100%">
  <div aria-hidden="true" style="display:none;max-height:0;overflow:hidden;mso-hide:all">${escapeHtml(preview || title)}${"&#847;&zwnj;&nbsp;".repeat(26)}</div>
  <table ${table} class="sheet" width="100%" bgcolor="#f1f3f8" style="table-layout:fixed"><tr><td align="center" class="outside" style="padding:40px 12px">
    <!--[if mso]><table ${table} width="600"><tr><td><![endif]-->
    <table ${table} class="message" width="100%" bgcolor="#ffffff" style="width:100%;max-width:600px;table-layout:fixed;border-collapse:separate;border-radius:14px">
      <tr><td bgcolor="#1e35b4" style="border-radius:14px 14px 0 0">
        <table ${table} width="100%" style="table-layout:fixed"><tr>
          <td class="brand" valign="middle" style="padding:18px 4px 18px 40px">
            <img src="${images}/email-signature.png" width="150" alt="gymindex" style="display:block;width:100%;max-width:150px;height:auto;color:#ffffff;font:700 20px/30px ${font};border:0">
          </td>
          <td class="art" width="63%" align="right" valign="bottom" style="line-height:0;font-size:0"><img src="${images}/email-weave.png" width="378" alt="" style="display:block;width:100%;height:auto;border-radius:0 14px 0 0;border:0"></td>
        </tr></table>
      </td></tr>
      <tr><td class="inside" align="left" style="padding:36px 40px 40px;${wrap}">
        <h1 style="margin:0;font:700 29px/36px ${font};letter-spacing:-.85px;color:#101b32;text-wrap:balance;${wrap}">${escapeHtml(title)}</h1>
        <p class="copy" style="margin:14px 0 0;font:16px/25px ${font};color:#394862;${wrap}">${lines(body)}</p>
        ${code ? codeBlock(code) : ""}
        ${details?.length ? detailsBlock(details) : ""}
        ${caption ? `<p class="note" style="margin:18px 0 0;font:15px/23px ${font};color:#46556e;${wrap}">${lines(caption)}</p>` : ""}
        ${link && button ? action(button, link) : ""}
      </td></tr>
      ${footer ? `<tr><td class="foot" bgcolor="#f9fafd" style="padding:22px 40px;border-top:1px solid #e6eaf2;border-radius:0 0 14px 14px;color:#53617a;font:14px/21px ${font};${wrap}">${lines(footer)}</td></tr>` : ""}
    </table>
    <!--[if mso]></td></tr></table><![endif]-->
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
