"use strict";
/* Suits, logo and the pictures: faces.webp, props.webp, hero.webp and blast.webp
   are renders of 3D models made for this game. */
const ART = {
  defs: `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset="1" stop-color="#eeb23c"/></linearGradient>
    <linearGradient id="logoFill" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffd766"/><stop offset="1" stop-color="#f39a1f"/></linearGradient>
    <symbol id="s0" viewBox="0 0 32 32"><path d="M16 2C18 8 29 13 29 20a6.300 6.300 0 0 1-11 4.200c.3 2.600 1.300 4.300 3 5.800H11c1.700-1.500 2.700-3.200 3-5.800A6.300 6.300 0 0 1 3 20C3 13 14 8 16 2z"/></symbol>
    <symbol id="s1" viewBox="0 0 32 32"><path d="M16 29.500C6 21.500 2 16 2 10.400a7.300 7.300 0 0 1 14-2.900 7.300 7.300 0 0 1 14 2.900c0 5.600-4 11.100-14 19.100z"/></symbol>
    <symbol id="s2" viewBox="0 0 32 32"><path d="M16 2a6.500 6.500 0 0 1 5.500 10A6.500 6.500 0 1 1 18 23.500c.3 2.800 1.200 4.900 3 6.500H11c1.800-1.600 2.700-3.700 3-6.500A6.500 6.500 0 1 1 10.500 12 6.500 6.500 0 0 1 16 2z"/></symbol>
    <symbol id="s3" viewBox="0 0 32 32"><path d="M16 1.500c3 5.200 6.800 10 11.500 14.500C22.800 20.500 19 25.300 16 30.500 13 25.300 9.200 20.500 4.500 16 9.200 11.500 13 6.700 16 1.500z"/></symbol>
  </defs></svg>`,
  suit: (s, cls = "") => `<svg class="pip ${cls}"><use href="#s${s}"/></svg>`,
};

/* Avatars: a cell of faces.webp (4 across, 3 down) on a coloured backdrop. */
const FACES = {
  "🥚": ["#bfe3ff", "#4f8fe6"], "🐼": ["#d2f5d6", "#3fae78"], "🦊": ["#d9ecff", "#5b86d8"], "🐯": ["#cfeaff", "#3f79dc"],
  "🐰": ["#ffd6e8", "#ea6f9f"], "🐵": ["#fff0b0", "#e7a62c"], "🐲": ["#ffe2b8", "#e8703a"], "🐱": ["#ecdcff", "#8a63e0"],
  "🐶": ["#c9f1fa", "#3a9fc8"], "🐸": ["#fff3a6", "#edb72a"], "🦁": ["#ffdcb0", "#d9562e"], "🐷": ["#cdf3e4", "#3fa888"],
};
function avatarHtml(id) {
  const i = Math.max(0, Object.keys(FACES).indexOf(id)), [a, b] = Object.values(FACES)[i];
  return `<span class="av" style="background-image:url(/faces.webp),radial-gradient(circle at 35% 25%,${a},${b} 85%);background-position:${i % 4 / 3 * 100}% ${(i >> 2) * 50}%,0 0"></span>`;
}
const prop = (i, cls = "") => `<i class="prop ${cls}" style="background-position:${i * 25}% 0"></i>`;      // 0 jester, 1 trophy, 2 clock, 3 coin, 4 bomb

const logoSvg = () => `<svg class="logo" viewBox="0 0 420 190" role="img" aria-label="Guan Dan 掼蛋">
  <g font-family="'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Noto Sans SC',sans-serif" font-weight="900" text-anchor="middle" transform="skewX(-7) translate(12 0)">
  <text x="210" y="122" font-size="124" stroke="#1d3a9c" stroke-width="22" stroke-linejoin="round" fill="#1d3a9c">掼蛋</text>
  <text x="210" y="122" font-size="124" stroke="#fff" stroke-width="8" stroke-linejoin="round" fill="#fff">掼蛋</text>
  <text x="210" y="122" font-size="124" fill="url(#logoFill)">掼蛋</text>
  <text x="210" y="174" font-size="38" letter-spacing="13" stroke="#1d3a9c" stroke-width="10" stroke-linejoin="round" fill="#1d3a9c">GUAN DAN</text>
  <text x="210" y="174" font-size="38" letter-spacing="13" fill="#fff">GUAN DAN</text></g></svg>`;

document.body.insertAdjacentHTML("afterbegin", ART.defs);
