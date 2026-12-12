#!/usr/bin/env node
/**
 * Generate Creem storefront art for the SyncroBrain store (PNGs are not committed).
 *
 * Output (default `.tmp/creem/`, override with argv[2]):
 *   <slug>.png   product covers, 1200x750
 *   banner.png   storefront banner, 3200x430 (graphic only, no text)
 *
 * Palette is the SyncroBrain mark (website/public/icon.svg): cyan #22D3EE, blue #2563EB and green #10B981 on a deep navy.
 * The SVG builders are pure strings (no Node APIs) so the same code can run in a
 * browser canvas when art has to be uploaded from a logged-in dashboard tab.
 *
 * Run: node scripts/gen-creem-covers.mjs [outDir]   (needs @resvg/resvg-js on the module path)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(process.argv[2] ?? join(root, ".tmp", "creem"));

const W = 1200;
const H = 750;
const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";

/** @typedef {{ slug: string; eyebrow: string; title: string; sub: string; badge?: string; titleSize: number }} Cover */

/** @type {Cover[]} */
export const covers = [
  { slug: "pro-month", eyebrow: "SYNCROBRAIN", title: "Pro", sub: "Monthly plan", titleSize: 200 },
  {
    slug: "pro-year",
    eyebrow: "SYNCROBRAIN",
    title: "Pro",
    sub: "Yearly plan",
    badge: "SAVE 17%",
    titleSize: 200,
  },
  {
    slug: "ultra-month",
    eyebrow: "SYNCROBRAIN",
    title: "Ultra",
    sub: "Monthly plan",
    titleSize: 200,
  },
  {
    slug: "ultra-year",
    eyebrow: "SYNCROBRAIN",
    title: "Ultra",
    sub: "Yearly plan",
    badge: "BEST VALUE",
    titleSize: 200,
  },
  {
    slug: "credits-6500",
    eyebrow: "AI POINTS",
    title: "6,500",
    sub: "One-time top-up",
    titleSize: 190,
  },
  {
    slug: "credits-21000",
    eyebrow: "AI POINTS",
    title: "21,000",
    sub: "One-time top-up",
    titleSize: 190,
  },
  {
    slug: "credits-37500",
    eyebrow: "AI POINTS",
    title: "37,500",
    sub: "One-time top-up",
    titleSize: 190,
  },
  {
    slug: "credits-85000",
    eyebrow: "AI POINTS",
    title: "85,000",
    sub: "One-time top-up",
    titleSize: 190,
  },
  {
    slug: "credits-180000",
    eyebrow: "AI POINTS",
    title: "180,000",
    sub: "One-time top-up",
    titleSize: 170,
  },
  {
    slug: "credits-500000",
    eyebrow: "AI POINTS",
    title: "500,000",
    sub: "One-time top-up",
    titleSize: 170,
  },
];

/** SyncroBrain mark (website/public/icon.svg, 32x32 box). */
const MARK_DEFS = `<linearGradient id="sb-bg" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop stop-color="#0a0f1e"/><stop offset="1" stop-color="#0d1428"/></linearGradient><linearGradient id="sb-stroke" x1="8" y1="8" x2="92" y2="96" gradientUnits="userSpaceOnUse"><stop stop-color="#22d3ee"/><stop offset="0.45" stop-color="#2563eb"/><stop offset="1" stop-color="#10b981"/></linearGradient><linearGradient id="sb-spark" x1="46" y1="0" x2="54" y2="12" gradientUnits="userSpaceOnUse"><stop stop-color="#c084fc"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>`;
const MARK = `<rect width="32" height="32" rx="8" fill="url(#sb-bg)"/><g transform="translate(1.6 2.2) scale(0.28)"><g stroke="url(#sb-spark)" stroke-width="1.4" stroke-linecap="round"><path d="M50 1.5 L51.2 4.8 L54.5 4.8 L51.8 6.8 L52.8 10 L50 8.2 L47.2 10 L48.2 6.8 L45.5 4.8 L48.8 4.8 Z" fill="url(#sb-spark)" stroke="none"/></g><g stroke="url(#sb-stroke)" stroke-width="1.35" stroke-linecap="round" opacity="0.9"><line x1="50" y1="52" x2="50" y2="22"/><line x1="50" y1="52" x2="76" y2="36"/><line x1="50" y1="52" x2="76" y2="68"/><line x1="50" y1="52" x2="50" y2="82"/><line x1="50" y1="52" x2="24" y2="68"/><line x1="50" y1="52" x2="24" y2="36"/></g><g stroke="url(#sb-stroke)" stroke-width="1.7" fill="none"><circle cx="24" cy="36" r="7.5"/><circle cx="50" cy="22" r="7.5"/><circle cx="76" cy="36" r="7.5"/><circle cx="76" cy="68" r="7.5"/><circle cx="50" cy="82" r="7.5"/><circle cx="24" cy="68" r="7.5"/><rect x="41" y="44" width="18" height="18" rx="2.8"/><line x1="50" y1="47" x2="50" y2="52"/><line x1="50" y1="52" x2="46.5" y2="57.5"/><line x1="50" y1="52" x2="53.5" y2="57.5"/><circle cx="50" cy="47" r="1.15" fill="url(#sb-stroke)" stroke="none"/><circle cx="46.5" cy="57.5" r="1" fill="url(#sb-stroke)" stroke="none"/><circle cx="53.5" cy="57.5" r="1" fill="url(#sb-stroke)" stroke="none"/></g></g>`;

/** @param {Cover} c */
export function coverSvg(c) {
  const g = [];
  for (let x = 0; x <= W; x += 60) g.push(`<path d="M${x} 0V${H}"/>`);
  for (let y = 0; y <= H; y += 60) g.push(`<path d="M0 ${y}H${W}"/>`);
  const bw = (c.badge?.length ?? 0) * 15 + 44;
  const badge = c.badge
    ? `<g transform="translate(96 ${H - 150})"><rect width="${bw}" height="48" rx="24" fill="#2563EB"/><text x="${bw / 2}" y="32" text-anchor="middle" font-family="${FONT}" font-size="22" font-weight="700" letter-spacing="3" fill="#FFFFFF">${c.badge}</text></g>`
    : "";
  const ts = c.titleSize;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${MARK_DEFS}<linearGradient id="bg" x1="0" y1="0" x2="${W}" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#070D1F"/><stop offset="100%" stop-color="#0F2A6B"/></linearGradient><radialGradient id="gl" cx="900" cy="330" r="520" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#22D3EE" stop-opacity="0.38"/><stop offset="60%" stop-color="#2563EB" stop-opacity="0.12"/><stop offset="100%" stop-color="#2563EB" stop-opacity="0"/></radialGradient><linearGradient id="tt" x1="96" y1="0" x2="760" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#DDEBFF"/></linearGradient><linearGradient id="ab" x1="0" y1="0" x2="0" y2="${H}" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#34D399"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/><g stroke="#7DD3FC" stroke-opacity="0.07">${g.join("")}</g><rect width="${W}" height="${H}" fill="url(#gl)"/><rect width="12" height="${H}" fill="url(#ab)"/><svg x="760" y="150" width="360" height="360" viewBox="0 0 32 32" fill="none">${MARK}</svg><text x="96" y="150" font-family="${FONT}" font-size="30" font-weight="700" letter-spacing="8" fill="#7DD3FC">${c.eyebrow}</text><text x="90" y="${150 + ts * 0.95 + 40}" font-family="${FONT}" font-size="${ts}" font-weight="800" fill="url(#tt)">${c.title}</text><text x="96" y="${150 + ts * 0.95 + 120}" font-family="${FONT}" font-size="44" fill="#DDEBFF">${c.sub}</text>${badge}<text x="96" y="${H - 56}" font-family="${FONT}" font-size="24" font-weight="500" letter-spacing="1" fill="#7DD3FC" fill-opacity="0.85">IoT command center · AI Copilot · safe automation</text></svg>`;
}

/**
 * Storefront banner: graphic only. The store page prints logo, name and tagline
 * under it and crops with object-fit: cover (about 7.5:1 on desktop), so the art
 * is a wide 3200x430 canvas and keeps its subject in the upper 70%.
 * Motif: a mesh of device tiles linked by glowing signal lines, with signal arcs.
 */
export function bannerSvg() {
  const BW = 3200;
  const BH = 430;
  const g = [];
  for (let x = 0; x <= BW; x += 80) g.push(`<path d="M${x} 0V${BH}"/>`);
  for (let y = 0; y <= BH; y += 80) g.push(`<path d="M0 ${y}H${BW}"/>`);
  /** Screen nodes: [cx, cy, width]. Hub in the middle, satellites fade towards both ends. */
  const nodes = [
    [260, 250, 96],
    [520, 140, 120],
    [760, 270, 104],
    [1040, 120, 132],
    [1290, 235, 112],
    [1600, 170, 190],
    [1910, 235, 112],
    [2160, 120, 132],
    [2440, 270, 104],
    [2680, 140, 120],
    [2940, 250, 96],
  ];
  const fade = (cx) => Math.max(0.28, 1 - (Math.abs(cx - BW / 2) / (BW / 2)) * 0.72);
  const links = [];
  for (let i = 0; i < nodes.length - 1; i += 1) {
    const [x1, y1] = nodes[i];
    const [x2, y2] = nodes[i + 1];
    const mx = (x1 + x2) / 2;
    const op = (fade(x1) * 0.9).toFixed(2);
    links.push(
      `<path d="M${x1} ${y1}C${mx} ${y1 - 70} ${mx} ${y2 - 70} ${x2} ${y2}" fill="none" stroke="#38BDF8" stroke-opacity="${op}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="2 14"/>`,
    );
  }
  const [hx, hy] = nodes[5];
  for (const i of [2, 3, 4, 6, 7, 8]) {
    const [x, y] = nodes[i];
    links.push(
      `<path d="M${hx} ${hy}Q${(hx + x) / 2} ${Math.min(hy, y) - 110} ${x} ${y}" fill="none" stroke="#34D399" stroke-opacity="0.28" stroke-width="2.5"/>`,
    );
  }
  const monitors = nodes.map(([cx, cy, w], i) => {
    const h = Math.round(w * 0.68);
    const x = cx - w / 2;
    const y = cy - h / 2;
    const op = fade(cx);
    const hub = i === 5;
    const body = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.round(w * 0.1)}" fill="${hub ? "#2563EB" : "#1D4ED8"}" fill-opacity="${hub ? 1 : (0.85 * op).toFixed(2)}"/>`;
    const screen = `<rect x="${x + w * 0.07}" y="${y + w * 0.07}" width="${w * 0.86}" height="${h - w * 0.14}" rx="${Math.round(w * 0.05)}" fill="${hub ? "#FFFFFF" : "#0B1F4D"}" fill-opacity="${hub ? 1 : (0.9 * op).toFixed(2)}"/>`;
    const stand = `<rect x="${cx - w * 0.22}" y="${y + h + 8}" width="${w * 0.44}" height="${Math.max(8, w * 0.06)}" rx="${Math.max(4, w * 0.03)}" fill="${hub ? "#34D399" : "#3B82F6"}" fill-opacity="${(op).toFixed(2)}"/>`;
    const glyph = `<path d="M${x + w * 0.2} ${y + h * 0.34}H${x + w * 0.62}M${x + w * 0.2} ${y + h * 0.52}H${x + w * 0.8}M${x + w * 0.2} ${y + h * 0.7}H${x + w * 0.5}" stroke="${hub ? "#2563EB" : "#38BDF8"}" stroke-opacity="${hub ? 0.9 : (0.6 * op).toFixed(2)}" stroke-width="${Math.max(3, w * 0.035)}" stroke-linecap="round"/>`;
    const glow = hub
      ? `<circle cx="${cx}" cy="${cy}" r="170" fill="#22D3EE" fill-opacity="0.2"/>`
      : "";
    return `${glow}${body}${screen}${glyph}${stand}`;
  });
  const arcs = [];
  for (const [cx, cy] of [[hx, hy]]) {
    for (let r = 150; r <= 650; r += 100) {
      arcs.push(
        `<path d="M${cx - r} ${cy + 20}A${r} ${r} 0 0 1 ${cx + r} ${cy + 20}" fill="none" stroke="#34D399" stroke-opacity="${(0.2 - (r - 150) / 4000).toFixed(3)}" stroke-width="3"/>`,
      );
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${BW}" height="${BH}" viewBox="0 0 ${BW} ${BH}"><defs><linearGradient id="bg" x1="0" y1="0" x2="${BW}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#070D1F"/><stop offset="50%" stop-color="#0F2A6B"/><stop offset="100%" stop-color="#070D1F"/></linearGradient><radialGradient id="gc" cx="${BW / 2}" cy="170" r="1000" gradientUnits="userSpaceOnUse" gradientTransform="translate(${BW / 2} 170) scale(1 0.34) translate(${-BW / 2} -170)"><stop offset="0%" stop-color="#22D3EE" stop-opacity="0.5"/><stop offset="55%" stop-color="#2563EB" stop-opacity="0.16"/><stop offset="100%" stop-color="#2563EB" stop-opacity="0"/></radialGradient><linearGradient id="vg" x1="0" y1="0" x2="${BW}" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#070D1F" stop-opacity="0.7"/><stop offset="22%" stop-color="#070D1F" stop-opacity="0"/><stop offset="78%" stop-color="#070D1F" stop-opacity="0"/><stop offset="100%" stop-color="#070D1F" stop-opacity="0.7"/></linearGradient></defs><rect width="${BW}" height="${BH}" fill="url(#bg)"/><g stroke="#7DD3FC" stroke-opacity="0.07">${g.join("")}</g><rect width="${BW}" height="${BH}" fill="url(#gc)"/>${arcs.join("")}${links.join("")}${monitors.join("")}<rect width="${BW}" height="${BH}" fill="url(#vg)"/></svg>`;
}

async function main() {
  const { Resvg } = await import("@resvg/resvg-js");
  mkdirSync(outDir, { recursive: true });
  const render = (svg, width) =>
    new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng();
  for (const c of covers) writeFileSync(join(outDir, `${c.slug}.png`), render(coverSvg(c), W));
  writeFileSync(join(outDir, "banner.png"), render(bannerSvg(), 3200));
  console.log(`wrote ${covers.length + 1} images to ${outDir}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
