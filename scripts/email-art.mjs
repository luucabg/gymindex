import sharp from "sharp";

// Keep the previous email-*.png files online for messages already delivered.
// New headers use a single wordmark and an edge-to-edge woven line pattern.
const blue = "#1e35b4";
const mark = '<path d="M3 7h11v8H3zM18 7h11v8H18zM3 19h11v8H3zM18 19h11v8H18zM14 3h4v26h-4z"/>';
const signature = `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="76" viewBox="0 0 168 38">
  <g fill="#fff" transform="translate(0 3)">${mark}</g>
  <text x="41" y="29" font-family="Arial,Helvetica,sans-serif" font-size="26" font-weight="700" letter-spacing="-1" fill="#fff">gymindex<tspan fill="#a9d8ff">.</tspan></text>
</svg>`;

// Two families of parallel curves meet at the fold. Use a single static PNG
// for email clients without gradients, background images, or SVG support.
const strands = (count, shape) => Array.from({length: count}, (_, i) =>
  `<path d="${shape(i / (count - 1))}" />`
).join("");
const weave = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="208" viewBox="0 0 380 104">
  <defs>
    <linearGradient id="light" x1="0" x2="1" y1="0" y2="0">
      <stop stop-color="#5875ff" stop-opacity="0"/><stop offset=".43" stop-color="#80b5ff"/>
      <stop offset=".7" stop-color="#daeeff"/><stop offset="1" stop-color="#6993ff"/>
    </linearGradient>
    <linearGradient id="fold" x2="1" y2=".35">
      <stop stop-color="${blue}"/><stop offset=".58" stop-color="#102894"/><stop offset="1" stop-color="#294ef2"/>
    </linearGradient>
    <linearGradient id="glow" x2="1" y2="0">
      <stop stop-color="${blue}"/><stop offset=".54" stop-color="#2550d8"/><stop offset="1" stop-color="#1430ab"/>
    </linearGradient>
  </defs>
  <rect width="380" height="104" fill="url(#glow)"/>
  <g fill="none" stroke="#719fff" stroke-opacity=".46" stroke-width=".75">
    ${strands(41, t => `M0 ${142+t*86} C 166 ${23-t*156} 238 ${181-t*252} 400 ${-108+t*158}`)}
  </g>
  <path d="M0 125 C184 127 183 -27 390 20 L390 115 H0Z" fill="url(#fold)"/>
  <g fill="none" stroke="url(#light)" stroke-width="1.15">
    ${strands(28, t => `M0 ${125+t*49} C ${184+t*48} ${127+t*12} ${183+t*44} ${-27+t*72} 390 ${20+t*122}`)}
  </g>
</svg>`;

export async function buildEmailArt() {
  await sharp(Buffer.from(signature)).png().toFile("public/images/email-signature.png");
  await sharp(Buffer.from(weave)).png({ palette: true, colours: 256, dither: 0 }).toFile("public/images/email-weave.png");
}
