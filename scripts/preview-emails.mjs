// Standalone, offline review of synthetic messages. Never import the mail worker here.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { emailExamples } from "../tests/fixtures/emails.ts";

const assets = { "email-logo.png": readFileSync("public/images/email-logo.png").toString("base64") };
const examples = Object.fromEntries(["es", "en", "pt"].map(locale => [locale, emailExamples(locale).map(example => {
  const html = example.html.replace(/href="[^"]*"/g, 'href="#" aria-disabled="true"')
    .replace(/src="https:\/\/gymindex\.app\/images\/(email-[a-z]+\.png)"/g, (_, file) => {
      assets[file] ??= readFileSync(`public/images/${file}`).toString("base64");
      return `src="${file}"`;
    });
  return { ...example, html };
})]));

const gallery = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Correos · gymindex</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f4f5f7;color:#172130;font:15px/1.5 system-ui,sans-serif}
header{background:white;border-bottom:1px solid #dfe3eb}
nav{display:flex;align-items:center;gap:12px;max-width:1120px;padding:18px 24px;margin:auto}
h1{font-size:20px;letter-spacing:-.7px;margin:0 auto 0 0;display:flex;align-items:center;gap:12px}
h1 img{display:block;width:118px}
h1 span{font-size:14px;font-weight:500;letter-spacing:0;color:#586376}
select,button{background:#fff;font:500 14px system-ui;color:inherit;border:1px solid #d4d9e3;border-radius:9px;min-height:44px;padding:0 12px;cursor:pointer}
select:hover,button:hover{background:#f4f6fb}
button{display:flex;gap:7px;align-items:center;justify-content:center}
button[aria-pressed=true]{color:#2038a7;background:#eef2ff;border-color:#a8b7f4}
:is(select,button):focus-visible{outline:3px solid #2946cf;outline-offset:3px}
svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
main{max-width:850px;margin:0 auto}
iframe{display:block;border:none;width:100%;margin:auto}
.mobile{max-width:390px}
p{text-align:center;color:#556175;font-size:13px;margin:0;padding:0 16px 20px}
@media(max-width:930px){nav{flex-wrap:wrap;justify-content:center;padding:15px 16px;gap:8px}h1{width:100%;justify-content:center;padding-bottom:4px}}
@media(max-width:670px){#example{flex:1 1 100%}select,button{flex:1;padding:0 5px;max-width:100%;font-size:13px}button svg{display:none}}
@media(max-width:390px){#mobile{display:none}}
</style></head>
<body><header><nav aria-label="Previsualización">
<h1><img alt="gymindex" src="data:image/png;base64,${assets["email-logo.png"]}"><span>Correos</span></h1>
<select id="example" aria-label="Tipo de correo"></select>
<select id="locale" aria-label="Idioma del correo"><option value="es">Español</option><option value="en">English</option><option value="pt">Português</option></select>
<button id="mobile" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>Móvil</button>
<button id="hide" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 6"/></svg>Sin imágenes</button>
</nav></header>
<main><iframe title="Correo de ejemplo" sandbox="allow-same-origin"></iframe>
<p role="status">Vista previa con datos ficticios. Los enlaces están desactivados.</p></main>
<script>
const {examples,assets}=${JSON.stringify({ examples, assets }).replaceAll("<", "\\u003c")};
const selector=document.querySelector("#example"),locale=document.querySelector("#locale"),frame=document.querySelector("iframe");
const mobile=document.querySelector("#mobile"),hide=document.querySelector("#hide");
const pressed=button=>button.getAttribute("aria-pressed")==="true";
for(const {name,id} of examples.es)selector.add(new Option(name,id));
const params=new URLSearchParams(location.hash.slice(1));
if(examples.es.some(x=>x.id===params.get("correo")))selector.value=params.get("correo");
if(Object.hasOwn(examples,params.get("idioma")))locale.value=params.get("idioma");
let observer;
frame.onload=()=>{
  const doc=frame.contentDocument;
  if(!doc?.body)return;
  doc.addEventListener("click",event=>event.preventDefault());
  observer?.disconnect();
  observer=new ResizeObserver(()=>frame.style.height=Math.ceil(doc.body.getBoundingClientRect().height)+"px");
  observer.observe(doc.body);
};
function render(){
  const {html}=examples[locale.value].find(x=>x.id===selector.value);
  frame.classList.toggle("mobile",pressed(mobile));
  frame.srcdoc=html.replace(/src="(email-[a-z]+\\.png)"/g,(_,name)=>pressed(hide)?"":'src="data:image/png;base64,'+assets[name]+'"');
  location.replace("#correo="+selector.value+"&idioma="+locale.value);
}
for(const button of [mobile,hide])button.onclick=()=>{
  button.setAttribute("aria-pressed",String(!pressed(button)));
  render();
};
selector.onchange=locale.onchange=render;
render();
</script></body></html>`;

mkdirSync(".local/correos", { recursive: true });
writeFileSync(".local/correos/index.html", gallery);
console.log(`${examples.es.length} examples in three languages at .local/correos/index.html`);

if (process.argv.includes("--serve")) {
  createServer((req, res) => {
    if (req.url !== "/" || !["GET", "HEAD"].includes(req.method)) return res.writeHead(404).end();
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
    res.end(gallery);
  }).listen(3003, "127.0.0.1", () => console.log("http://127.0.0.1:3003/"));
}
