// Gera os ícones do Android, as telas de abertura e a imagem de compartilhamento a partir de
// public/favicon.svg. Uso: node scripts/generate-brand-assets.mjs
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const RES = "android/app/src/main/res";
const BRAND = "#085041";
const SPLASH_BACKGROUND = "#F6F7F9";

const source = readFileSync("public/favicon.svg", "utf8");
const mark = source.match(/<g id="mark">[\s\S]*<\/g>/)[0];

const svg = (viewBox, content, size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size}" height="${size}">${content}</svg>`;
// Ícone legado: o desenho sobre o fundo da marca, quadrado arredondado ou círculo.
const square = (size) => svg("18 18 72 72", `<rect x="18" y="18" width="72" height="72" rx="16" fill="${BRAND}"/>${mark}`, size);
const round = (size) => svg("18 18 72 72", `<circle cx="54" cy="54" r="36" fill="${BRAND}"/>${mark}`, size);
// Camada da frente do ícone adaptável: só a marca, sobre transparente, na grade de 108.
const foreground = (size) => svg("0 0 108 108", mark, size);

const browser = await chromium.launch();
const page = await browser.newPage();

async function png(path, width, height, html, transparent = true) {
  await page.setViewportSize({ width, height });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>*{margin:0;padding:0}body{width:${width}px;height:${height}px;overflow:hidden}svg{display:block}</style>${html}`);
  await page.evaluate(() => document.fonts.ready);
  const image = await page.screenshot({ omitBackground: transparent });
  if (path) writeFileSync(path, image);
  return image;
}

for (const [density, scale] of [["mdpi", 1], ["hdpi", 1.5], ["xhdpi", 2], ["xxhdpi", 3], ["xxxhdpi", 4]]) {
  const folder = `${RES}/mipmap-${density}`;
  await png(`${folder}/ic_launcher.png`, 48 * scale, 48 * scale, square(48 * scale));
  await png(`${folder}/ic_launcher_round.png`, 48 * scale, 48 * scale, round(48 * scale));
  await png(`${folder}/ic_launcher_foreground.png`, 108 * scale, 108 * scale, foreground(108 * scale));
}

const splashes = {
  "drawable": [480, 320],
  "drawable-land-mdpi": [480, 320], "drawable-land-hdpi": [800, 480], "drawable-land-xhdpi": [1280, 720],
  "drawable-land-xxhdpi": [1600, 960], "drawable-land-xxxhdpi": [1920, 1280],
  "drawable-port-mdpi": [320, 480], "drawable-port-hdpi": [480, 800], "drawable-port-xhdpi": [720, 1280],
  "drawable-port-xxhdpi": [960, 1600], "drawable-port-xxxhdpi": [1280, 1920],
};
for (const [folder, [width, height]] of Object.entries(splashes)) {
  const size = Math.round(Math.min(width, height) * 0.278);
  await png(
    `${RES}/${folder}/splash.png`, width, height,
    `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:${SPLASH_BACKGROUND}">${square(size)}</div>`,
    false,
  );
}

for (const size of [16, 32, 48]) await png(`public/favicon-${size}.png`, size, size, square(size));

const outfit = readFileSync("node_modules/@fontsource/outfit/files/outfit-latin-700-normal.woff2").toString("base64");
await png(
  "public/og-image.png", 1200, 630,
  `<style>@font-face{font-family:Outfit;src:url(data:font/woff2;base64,${outfit}) format("woff2")}</style>
   <div style="width:100%;height:100%;background:${BRAND};color:#fff;font-family:Outfit,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px">
     ${svg("27 27 54 54", mark, 200)}
     <div style="font-size:84px">Grana em Dia</div>
     <div style="font-size:34px;color:#a6e3cf">Controle financeiro: gastos, contas a pagar e orçamento</div>
   </div>`,
  false,
);

await browser.close();
console.log("ícones, aberturas e imagem de compartilhamento gerados");
