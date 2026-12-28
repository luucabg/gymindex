import sharp from "sharp";

// The curves follow the markings of an athletics track. All five scenes use
// the same canvas, so the email header stays put when the artwork changes.
const lanes = Array.from({ length: 10 }, (_, i) =>
  `<path d="M ${34 + i * 10} -8 C ${60 + i * 10} 103 ${167 + i * 5} ${158 - i * 9} 305 ${102 - i * 10}" stroke="${i === 6 ? "#b3c4ff" : "#dce5ff"}" stroke-width="${i === 6 ? 2 : 1}" fill="none"/>`
).join("");

const ink = "#172d90";
const blue = "#2946cf";
const mark = `<path d="M3 7h11v8H3zM18 7h11v8H18zM3 19h11v8H3zM18 19h11v8H18zM14 3h4v26h-4z"/>`;
const palette = `<defs>
  <linearGradient id="blue" x2=".82" y2="1">
    <stop stop-color="#6587ff"/><stop offset=".46" stop-color="#3758ee"/><stop offset="1" stop-color="#2038b5"/>
  </linearGradient>
  <linearGradient id="paper" x2=".5" y2="1">
    <stop stop-color="white"/><stop offset="1" stop-color="#e4ecff"/>
  </linearGradient>
  <linearGradient id="steel" x2="1" y2="1">
    <stop stop-color="#a1b7ff"/><stop offset=".48" stop-color="#f8fbff"/><stop offset="1" stop-color="#6e89ef"/>
  </linearGradient>
</defs>`;

const scenes = {
  team: `<g transform="translate(101 42) rotate(-17)">
      <rect width="91" height="62" y="3" rx="9" fill="#a3b7fa"/>
      <rect width="91" height="62" rx="9" fill="url(#paper)" stroke="#b6c8ff"/>
      <g transform="translate(9 9) scale(.8)" fill="${blue}">${mark}</g>
      <path d="M14 42h40m-40 8h20" stroke="#90aaff" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g transform="translate(150 34) rotate(12)">
      <rect width="99" height="67" y="4" rx="10" fill="${ink}"/>
      <rect width="99" height="67" rx="10" fill="url(#blue)" stroke="#6b8aff"/>
      <rect x="10" y="11" width="36" height="45" rx="6" fill="#1e3cc6"/>
      <circle cx="28" cy="27" r="8" fill="#fff"/>
      <path d="M15 49a13 13 0 0 1 26 0z" fill="#edf1ff"/>
      <path d="M57 19h29m-29 9h19" stroke="#d4e0ff" stroke-width="4" stroke-linecap="round"/>
      <path d="M57 43v11m4-11v11m7-11v11m7-11v11m4-11v11m8-11v11" stroke="#9ebaff" stroke-width="2"/>
      <path d="M64 43v11m7-11v11m12-11v11" stroke="#9ebaff" stroke-width="1"/>
    </g>
    <g transform="translate(234 44)">
      <circle cy="2" r="16" fill="${ink}"/><circle r="16" fill="#fff" stroke="#c1d0ff"/>
      <path d="M0 -7v14M-7 0H7" stroke="${blue}" stroke-width="4" stroke-linecap="round"/>
    </g>`,
  letter: `<g transform="translate(114 50) rotate(-10)">
      <path d="M0 12L45 -14 Q52 -18 59 -14L104 12V73H0Z" fill="${ink}"/>
      <g transform="translate(18 -18) rotate(6 34 39)">
        <rect width="68" height="75" rx="7" fill="url(#paper)" stroke="#b6caff"/>
        <g transform="translate(22 8) scale(.75)" fill="${blue}">${mark}</g>
        <path d="M13 38h42m-35 7h28" stroke="#a8bdff" stroke-linecap="round" stroke-width="3"/>
      </g>
      <path d="M0 12L52 44L104 12V69Q104 77 96 77H8Q0 77 0 69Z" fill="${ink}"/>
      <path d="M0 12L52 44L104 12V66Q104 74 96 74H8Q0 74 0 66Z" fill="url(#blue)"/>
      <path d="M0 12L54 45L3 71Q0 68 0 66Z" fill="#6386ff"/>
      <path d="M2 71L45 42Q52 37 59 42L102 71Q100 74 96 74H8Q4 74 2 71" fill="url(#blue)"/>
      <path d="M3 70L45 41Q52 36 59 41L101 70" fill="none" stroke="#87a6ff"/>
    </g>
    <circle cx="227" cy="87" r="19" fill="${ink}"/><circle cx="227" cy="84" r="19" fill="#fff" stroke="#b4c8ff"/>
    <path d="M218 84l6 6 12-13" stroke="${blue}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  access: `<g transform="translate(127 23) rotate(-12 36 45)">
      <path d="M16 45V23a20 20 0 0 1 40 0v22" stroke="#8fa8f1" stroke-width="13" fill="none"/>
      <path d="M16 45V21a20 20 0 0 1 40 0v24" stroke="url(#steel)" stroke-width="11" fill="none"/>
      <rect y="38" width="72" height="55" rx="11" fill="${ink}"/>
      <rect y="34" width="72" height="55" rx="11" fill="url(#blue)" stroke="#5477ff"/>
      <path d="M32 63a8 8 0 1 1 8 0l2 11H30Z" fill="#fff"/>
    </g>
    <g transform="translate(232 66) rotate(29)">
      <path d="M-5 14h10v45H-9v-9h-5V42H-5Z" fill="#94adf7" stroke="#829cee" stroke-linejoin="round" stroke-width="3"/>
      <path d="M-5 11H5v45H-9v-9h-5v-8H-5Z" fill="url(#paper)" stroke="#c3d4ff" stroke-linejoin="round" stroke-width="2"/>
      <circle cy="3" r="15" fill="none" stroke="#7798ee" stroke-width="12"/>
      <circle r="15" fill="none" stroke="#b6c8ff" stroke-width="13"/>
      <circle r="15" fill="none" stroke="url(#paper)" stroke-width="11"/>
    </g>`,
  calendar: `<g transform="translate(122 33) rotate(-9 48 41)">
      <rect y="5" width="98" height="81" rx="11" fill="${ink}"/>
      <rect width="98" height="81" rx="11" fill="url(#paper)" stroke="#abc2ff"/>
      <path d="M0 12Q0 0 12 0H86Q98 0 98 12V25H0Z" fill="url(#blue)"/>
      <path d="M24 -5v17m50-17v17" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
      <path d="M24 -8V9m50-17V9" stroke="url(#steel)" stroke-width="7" stroke-linecap="round"/>
      ${Array.from({ length: 15 }, (_, i) => `<rect x="${13 + i % 5 * 16}" y="${34 + Math.floor(i / 5) * 14}" width="9" height="8" rx="2" fill="${i===7 ? blue : '#bacafa'}"/>`).join("")}
    </g>
    <g transform="translate(219 90)">
      <circle cy="3" r="25" fill="${ink}"/><circle r="25" fill="url(#blue)"/>
      <circle r="19" fill="#fff"/><path d="M0 -12V0l10 5" fill="none" stroke="${blue}" stroke-width="3.5" stroke-linecap="round"/>
    </g>`,
  document: `<g transform="translate(116 34) rotate(-13 40 40)">
      <rect y="4" width="78" height="79" rx="10" fill="${ink}"/>
      <rect width="78" height="79" rx="10" fill="url(#blue)"/>
      <g transform="translate(9 12) scale(.6)" fill="#fff">${mark}</g>
    </g>
    <g transform="translate(150 22) rotate(10 40 45)">
      <path d="M0 9Q0 0 9 0H55L78 23V93l-10-6-10 6-10-6-10 6-10-6-10 6-10-6-8 6Z" fill="#99b0f9" transform="translate(0 3)"/>
      <path d="M0 9Q0 0 9 0H55L78 23V93l-10-6-10 6-10-6-10 6-10-6-10 6-10-6-8 6Z" fill="url(#paper)" stroke="#b2c5ff"/>
      <path d="M55 0V16Q55 23 62 23H78Z" fill="#a2bcff"/>
      <path d="M14 20h21M14 67h49" stroke="${blue}" stroke-width="5" stroke-linecap="round"/>
      <path d="M14 36h48m-48 9h33m-33 9h42" stroke="#adc1fa" stroke-width="4" stroke-linecap="round"/>
    </g>`,
};

export async function buildEmailArt() {
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="336" height="76" viewBox="0 0 168 38">
    <rect width="168" height="38" fill="white"/><g fill="${blue}" transform="translate(0 3)">${mark}</g>
    <text x="41" y="29" font-family="Arial,Helvetica,sans-serif" font-size="26" font-weight="700" letter-spacing="-1" fill="#17202b">gymindex<tspan fill="${blue}">.</tspan></text>
  </svg>`;
  await sharp(Buffer.from(logo)).png().toFile("public/images/email-logo.png");
  for (const [name, scene] of Object.entries(scenes)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="578" height="276" viewBox="0 0 289 138">
      ${palette}<rect width="289" height="138" fill="white"/>${lanes}
      <g fill="#7395fe"><circle cx="91" cy="77" r="3"/><circle cx="241" cy="19" r="2"/><circle cx="112" cy="115" r="2"/></g>
      <path d="M92 37l10 6m-15 6 10 2m4-23 6 9" stroke="#6488f9" stroke-linecap="round" stroke-width="2.6"/>
      ${scene}
    </svg>`;
    await sharp(Buffer.from(svg)).png({ palette: true, colours: 128, dither: 0 }).toFile(`public/images/email-${name}.png`);
  }
}
