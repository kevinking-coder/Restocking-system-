/**
 * Turns the raw Playwright recordings into the final demo videos with FFmpeg:
 *   intro title card → captioned walkthrough → outro card
 *
 *   node scripts/make-video.mjs [desktop|mobile|all]
 *
 * Input:  demo/raw/<mode>/walkthrough.webm + captions.json (from record-demo.mjs)
 * Output: demo/saskia-demo.mp4 (desktop, 1280x720) and demo/saskia-demo-mobile.mp4
 */
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FONTS = path.join(ROOT, 'scripts', 'fonts');
const MODE = process.argv[2] || 'all';
const FPS = 30;
const INTRO_S = 4;
const OUTRO_S = 4.5;

const OUTPUT = { desktop: 'saskia-demo.mp4', mobile: 'saskia-demo-mobile.mp4' };

const LOGO_SVG = `
<svg width="SIZE" height="SIZE" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#F1E3BF"/><stop offset="45%" stop-color="#C9A55C"/><stop offset="100%" stop-color="#8E6F33"/>
  </linearGradient></defs>
  <circle cx="50" cy="50" r="47" fill="none" stroke="url(#g)" stroke-width="1.4"/>
  <circle cx="50" cy="50" r="42" fill="none" stroke="url(#g)" stroke-width="0.6" opacity="0.7"/>
  <rect x="48" y="1" width="4" height="4" transform="rotate(45 50 3)" fill="url(#g)"/>
  <rect x="95" y="48" width="4" height="4" transform="rotate(45 97 50)" fill="url(#g)"/>
  <rect x="48" y="95" width="4" height="4" transform="rotate(45 50 97)" fill="url(#g)"/>
  <rect x="1" y="48" width="4" height="4" transform="rotate(45 3 50)" fill="url(#g)"/>
  <path d="M63.5 30.5c-3.6-4.2-8.6-6.3-14.2-6.3-8.9 0-15.4 5.3-15.4 12.6 0 7.8 6.9 10.9 14.9 13.6 8.4 2.8 15.6 5.6 15.6 13.4 0 7.6-6.8 13.1-16.1 13.1-6.6 0-12.2-2.8-15.8-7.4" fill="none" stroke="url(#g)" stroke-width="5.2" stroke-linecap="round"/>
  <path d="M63.5 30.5c1.2 1.4 2.1 3 2.6 4.6M32.5 69.5c-1.1-1.4-2-3-2.5-4.6" fill="none" stroke="url(#g)" stroke-width="2" stroke-linecap="round"/>
</svg>`;

function cardHtml({ eyebrow, title, subtitle, portrait }) {
  const fontUrl = (f) => `file://${path.join(FONTS, f)}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face { font-family: Cormorant; src: url('${fontUrl('CormorantGaramond-Medium.ttf')}'); }
    @font-face { font-family: Cormorant; font-style: italic; src: url('${fontUrl('CormorantGaramond-MediumItalic.ttf')}'); }
    @font-face { font-family: Jost; src: url('${fontUrl('Jost-Regular.ttf')}'); }
    html, body { margin: 0; height: 100%; }
    body { background: radial-gradient(ellipse at center, #2a2615 0%, #1B190E 55%, #100f08 100%);
           color: #F4EDE0; display: grid; place-items: center; font-family: Jost, sans-serif; }
    .frame { position: relative; border: 1px solid rgba(201,165,92,.45); padding: ${portrait ? '90px 50px' : '70px 110px'};
             text-align: center; max-width: ${portrait ? '78%' : '70%'}; }
    .frame::before { content: ''; position: absolute; inset: -12px; border: 1px solid rgba(201,165,92,.18); }
    .eyebrow { margin-top: 34px; font-size: ${portrait ? 15 : 13}px; letter-spacing: .42em; text-transform: uppercase; color: #C9A55C; }
    h1 { font-family: Cormorant, serif; font-weight: 500; font-size: ${portrait ? 64 : 64}px; line-height: 1.08; margin: 18px 0 0;
         font-variant-numeric: lining-nums; }
    h1 em { color: #E4CA8D; }
    .rule { margin: 28px auto; width: 140px; height: 1px; background: linear-gradient(90deg, transparent, #C9A55C, transparent); }
    p { margin: 0; font-size: ${portrait ? 22 : 19}px; letter-spacing: .06em; color: #B9AF9A; font-weight: 300; }
  </style></head><body><div class="frame">
    ${LOGO_SVG.replaceAll('SIZE', portrait ? '120' : '104')}
    <div class="eyebrow">${eyebrow}</div>
    <h1>${title}</h1>
    <div class="rule"></div>
    <p>${subtitle}</p>
  </div></body></html>`;
}

async function renderCards(size, dir) {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: size });
  const portrait = size.height > size.width;
  const cards = {
    intro: {
      eyebrow: 'Saskia Fine Dining Restaurant',
      title: 'Online Booking System <em>– Demo</em>',
      subtitle: 'Guest reservations &amp; staff dashboard',
    },
    outro: {
      eyebrow: 'Thank you for watching',
      title: 'Built by<br><em>Mindflow Technical Solutions</em>',
      subtitle: 'React · Tailwind CSS · Supabase',
    },
  };
  for (const [name, content] of Object.entries(cards)) {
    const file = path.join(dir, `${name}.html`);
    fs.writeFileSync(file, cardHtml({ ...content, portrait }));
    await page.goto(`file://${file}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(dir, `${name}.png`) });
  }
  await browser.close();
}

/** Simple word wrap so captions fit narrow (portrait) frames. */
function wrap(text, maxChars) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > maxChars && line) {
      lines.push(line);
      line = word;
    } else line = (line + ' ' + word).trim();
  }
  if (line) lines.push(line);
  return lines;
}

function captionFilters({ captions, size }, dir) {
  const portrait = size.height > size.width;
  const fontSize = portrait ? 34 : 30;
  const lineGap = Math.round(fontSize * 1.75);
  const maxChars = portrait ? 36 : 70;
  const bottom = portrait ? 150 : 64;
  const font = path.join(FONTS, 'Jost-Regular.ttf');
  const filters = [];

  captions.forEach((c, i) => {
    const s = (c.start + 0.15).toFixed(2);
    const e = (c.end - 0.1).toFixed(2);
    const alpha = `min(1\\,min((t-${s})/0.35\\,(${e}-t)/0.35))`;
    const lines = wrap(c.text.replace(/ - /g, ' – '), maxChars);
    lines.forEach((line, j) => {
      const file = path.join(dir, `caption-${i}-${j}.txt`);
      fs.writeFileSync(file, line);
      const y = `h-${bottom + (lines.length - 1 - j) * lineGap}-text_h`;
      filters.push(
        `drawtext=fontfile='${font}':textfile='${file}':fontsize=${fontSize}:fontcolor=0xF1E3BF:` +
          `box=1:boxcolor=0x13110A@0.86:boxborderw=18:x=(w-text_w)/2:y=${y}:` +
          `enable='between(t\\,${s}\\,${e})':alpha='${alpha}'`,
      );
    });
  });
  return filters;
}

function ffmpeg(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
}

async function build(mode) {
  const rawDir = path.join(ROOT, 'demo', 'raw', mode);
  const meta = JSON.parse(fs.readFileSync(path.join(rawDir, 'captions.json'), 'utf8'));
  const { size } = meta;
  const tmp = path.join(ROOT, 'demo', 'tmp', mode);
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });

  await renderCards(size, tmp);

  const fmt = `scale=${size.width}:${size.height}:flags=lanczos,setsar=1,fps=${FPS},format=yuv420p`;
  const main = [fmt, ...captionFilters(meta, tmp), `fade=t=in:st=0:d=0.6`, `fade=t=out:st=${(meta.duration - 0.8).toFixed(2)}:d=0.8`].join(',');
  const card = (d) => `${fmt},fade=t=in:st=0:d=0.8,fade=t=out:st=${d - 0.8}:d=0.8`;

  const out = path.join(ROOT, 'demo', OUTPUT[mode]);
  ffmpeg([
    '-loop', '1', '-framerate', String(FPS), '-t', String(INTRO_S), '-i', path.join(tmp, 'intro.png'),
    '-i', path.join(rawDir, 'walkthrough.webm'),
    '-loop', '1', '-framerate', String(FPS), '-t', String(OUTRO_S), '-i', path.join(tmp, 'outro.png'),
    '-filter_complex',
    `[0:v]${card(INTRO_S)}[a];[1:v]trim=duration=${meta.duration.toFixed(2)},setpts=PTS-STARTPTS,${main}[b];` +
      `[2:v]${card(OUTRO_S)}[c];[a][b][c]concat=n=3:v=1:a=0[v]`,
    '-map', '[v]',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    out,
  ]);
  console.log(`[${mode}] wrote ${path.relative(ROOT, out)}`);
}

const modes = MODE === 'all' ? ['desktop', 'mobile'] : [MODE];
for (const m of modes) {
  if (!fs.existsSync(path.join(ROOT, 'demo', 'raw', m, 'captions.json'))) {
    console.warn(`[${m}] no recording found — run npm run demo:record first`);
    continue;
  }
  await build(m);
}
