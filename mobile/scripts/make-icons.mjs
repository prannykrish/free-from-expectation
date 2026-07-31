/**
 * Generates the app icon / adaptive icon / splash from the "ffe." Paper & Ink
 * mark. Needs @resvg/resvg-js (not a runtime dep):
 *
 *   cd mobile && npx --yes @resvg/resvg-js@latest --version >/dev/null 2>&1 || true
 *   node --experimental-vm-modules scripts/make-icons.mjs   # or just: node scripts/make-icons.mjs
 *
 * Simplest: `npm i -D @resvg/resvg-js` in mobile/, then `node scripts/make-icons.mjs`.
 */
import { Resvg } from "@resvg/resvg-js";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");
mkdirSync(OUT, { recursive: true });

const PAPER = "#e8e1d2";
const INK = "#1f1d1a";
const ACCENT = "#9c3b2e";

const svg = ({ size, bg, fontSize }) => {
  const y = size / 2 + fontSize * 0.34; // approximate visual centering
  const bgRect = bg ? `<rect width="${size}" height="${size}" fill="${bg}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    ${bgRect}
    <text x="${size / 2}" y="${y}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="500" font-size="${fontSize}">
      <tspan fill="${INK}">ffe</tspan><tspan fill="${ACCENT}">.</tspan>
    </text>
  </svg>`;
};

const render = (svgStr, size, file) => {
  const r = new Resvg(svgStr, {
    fitTo: { mode: "width", value: size },
    font: { loadSystemFonts: true, defaultFontFamily: "Georgia" },
    background: "rgba(0,0,0,0)",
  });
  writeFileSync(join(OUT, file), r.render().asPng());
  console.log("wrote", file);
};

render(svg({ size: 1024, bg: PAPER, fontSize: 470 }), 1024, "icon.png");
render(svg({ size: 1024, bg: null, fontSize: 300 }), 1024, "adaptive-icon.png");
render(svg({ size: 1600, bg: PAPER, fontSize: 300 }), 1600, "splash.png");
