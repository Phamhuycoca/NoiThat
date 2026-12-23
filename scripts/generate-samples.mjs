// Sinh ảnh minh họa SVG vào public/samples. Chạy: node scripts/generate-samples.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const out = path.resolve(import.meta.dirname, '../public/samples');
mkdirSync(out, { recursive: true });

const palettes = [
  { wall: '#efe6da', floor: '#d9c7b0', main: '#a9714b', dark: '#6f4a32', soft: '#e8d3bd', accent: '#7d8b6a' },
  { wall: '#e4e7df', floor: '#cbbda6', main: '#6f7f68', dark: '#47523f', soft: '#cfd8c8', accent: '#c08552' },
  { wall: '#f1e4dc', floor: '#cfb8a4', main: '#b9654a', dark: '#6d3a2b', soft: '#ecc9b8', accent: '#4f6272' },
];

const r = (x, y, w, h, fill, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const c = (x, y, rad, fill) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`;
const shadow = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="14" fill="#000" opacity=".12"/>`;

const plant = (x, y, p) =>
  `<path d="M${x} ${y - 60}q-60-30-50-110q50 20 50 110q0-110 55-130q15 90-55 130" fill="${p.accent}"/>` +
  `<path d="M${x - 34} ${y - 64}h68l-10 64h-48z" fill="${p.dark}"/>`;

const items = {
  sofa: (p, v) =>
    shadow(400, 512, 290) + r(160, 300, 480, 130, p.main, 26) + r(130, 350, 80, 130, p.dark, 24) + r(590, 350, 80, 130, p.dark, 24) +
    Array.from({ length: v + 1 }, (_, i) => r(205 + (i * 390) / (v + 1), 385, 390 / (v + 1) - 6, 75, p.soft, 16)).join('') +
    r(200, 455, 400, 34, p.main, 8) + r(180, 485, 16, 28, p.dark) + r(604, 485, 16, 28, p.dark) + r(230, 325, 80, 70, p.accent, 14),
  'ban-an': (p, v) =>
    shadow(400, 512, 270) + r(150, 340, 500, 26, p.main, v === 2 ? 13 : 4) +
    (v === 2 ? r(380, 366, 40, 130, p.dark) + r(300, 492, 200, 18, p.dark, 9) : r(185, 366, 22, 146, p.dark) + r(593, 366, 22, 146, p.dark)) +
    r(255, 400, 90, 14, p.soft, 6) + r(262, 414, 10, 98, p.soft) + r(328, 414, 10, 98, p.soft) +
    r(455, 400, 90, 14, p.soft, 6) + r(462, 414, 10, 98, p.soft) + r(528, 414, 10, 98, p.soft) +
    r(382, 296, 36, 44, p.accent, 10) + c(400, 280, 24, p.accent),
  giuong: (p, v) =>
    shadow(400, 512, 310) + r(130, 230 + v * 15, 540, 200, p.dark, v * 14) + r(120, 400, 560, 90, p.main, 14) + r(135, 360, 530, 70, '#fbf7f1', 20) +
    r(180, 320, 180, 62, '#fff', 22) + r(440, 320, 180, 62, '#fff', 22) + r(135, 395, 530, 56, p.soft, 12) + r(140, 488, 18, 26, p.dark) + r(642, 488, 18, 26, p.dark),
  tu: (p, v) =>
    shadow(400, 512, 210) + r(210, 130, 380, 370, p.main, 8) +
    Array.from({ length: v + 1 }, (_, i) => r(222 + (i * 356) / (v + 1), 144, 356 / (v + 1) - 8, 250, p.soft, 4) + c(236 + (i * 356) / (v + 1), 270, 6, p.dark)).join('') +
    r(222, 404, 174, 82, p.soft, 4) + r(404, 404, 174, 82, p.soft, 4) + c(309, 445, 6, p.dark) + c(491, 445, 6, p.dark) + r(225, 498, 16, 16, p.dark) + r(559, 498, 16, 16, p.dark),
  ghe: (p, v) =>
    shadow(400, 512, 150) + r(300, 200, 200, 190, p.main, [16, 60, 100][v - 1]) + r(280, 365, 240, 52, p.soft, 20) + r(300, 415, 16, 98, p.dark) + r(484, 415, 16, 98, p.dark) +
    (v > 1 ? r(262, 320, 26, 100, p.dark, 12) + r(512, 320, 26, 100, p.dark, 12) : ''),
  'trang-tri': (p, v) =>
    [
      shadow(400, 512, 120) + r(394, 230, 12, 270, p.dark) + `<path d="M330 240l30-110h80l30 110z" fill="${p.soft}"/>` + r(340, 494, 120, 18, p.dark, 9) + c(400, 250, 16, '#fff3c9'),
      shadow(400, 512, 120) + plant(400, 512, p).replaceAll('fill', 'stroke-width="0" fill') + c(400, 210, 60, p.soft) + r(260, 140, 280, 12, p.dark, 6),
      r(230, 140, 160, 220, p.dark, 4) + r(244, 154, 132, 192, p.soft) + c(310, 235, 40, p.main) + r(410, 170, 160, 190, p.dark, 4) + r(424, 184, 132, 162, p.accent) + c(500, 290, 34, p.soft),
    ][v - 1],
};

const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title>${body}</svg>\n`;

for (const [name, draw] of Object.entries(items)) {
  for (const v of [1, 2, 3]) {
    const p = palettes[v - 1];
    writeFileSync(path.join(out, `${name}-${v}.svg`), svg(800, 600, r(0, 0, 800, 600, p.wall) + r(0, 480, 800, 120, p.floor) + draw(p, v), name));
  }
}

const banner = (p, scene) => svg(1600, 700, r(0, 0, 1600, 700, p.wall) + r(0, 560, 1600, 140, p.floor) + r(1090, 90, 300, 260, '#fffaf2', 6) + r(1236, 90, 8, 260, p.wall) + scene, 'banner');
const place = (body, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
writeFileSync(path.join(out, 'banner-1.svg'), banner(palettes[0], place(items.sofa(palettes[0], 2), 690, 60, 1.1) + plant(1490, 625, palettes[0])));
writeFileSync(path.join(out, 'banner-2.svg'), banner(palettes[1], place(items['ban-an'](palettes[1], 1), 700, 60, 1.1) + plant(1500, 625, palettes[1])));
writeFileSync(path.join(out, 'logo.svg'), svg(64, 64, r(0, 0, 64, 64, '#6f4a32', 14) + r(16, 24, 32, 14, '#efe6da', 5) + r(12, 32, 40, 12, '#e8d3bd', 5) + r(16, 44, 4, 7, '#efe6da') + r(44, 44, 4, 7, '#efe6da'), 'logo'));
