/**
 * Records the demo walkthrough with Playwright.
 *
 *   node scripts/record-demo.mjs [desktop|mobile|all] [baseUrl]
 *
 * Needs the site running (npm run build && npm run preview -- --port 4173).
 * Writes demo/raw/<mode>/walkthrough.webm and captions.json (caption timings
 * used by scripts/make-video.sh).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODE = process.argv[2] || 'all';
const BASE = process.argv[3] || 'http://localhost:4173';

const pad = (n) => String(n).padStart(2, '0');
const isoDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const PROFILES = {
  desktop: {
    context: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
    video: { width: 1280, height: 720 },
    output: { width: 1280, height: 720 },
  },
  mobile: {
    context: { ...devices['iPhone 13'] }, // 390 x 664 CSS px viewport
    video: { width: 390, height: 664 }, // Playwright records at CSS-pixel size…
    output: { width: 780, height: 1328 }, // …make-video.mjs upscales 2x for sharper captions
  },
};

/** A visible cursor + click ripple, because headless video does not show the mouse. */
const CURSOR_SCRIPT = `
  window.addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.id = '__demo_cursor';
    c.style.cssText = 'position:fixed;left:-50px;top:-50px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;' +
      'border:2px solid #E4CA8D;background:rgba(228,202,141,.25);box-shadow:0 0 12px rgba(228,202,141,.6);' +
      'z-index:2147483647;pointer-events:none;transition:transform .15s ease;';
    document.body.appendChild(c);
    window.addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    window.addEventListener('mousedown', (e) => {
      c.style.transform = 'scale(.7)';
      const r = document.createElement('div');
      r.style.cssText = 'position:fixed;left:' + e.clientX + 'px;top:' + e.clientY + 'px;width:16px;height:16px;margin:-8px 0 0 -8px;' +
        'border-radius:50%;border:2px solid #E4CA8D;z-index:2147483646;pointer-events:none;transition:all .5s ease-out;opacity:1;';
      document.body.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = 'scale(3.2)'; r.style.opacity = '0'; });
      setTimeout(() => r.remove(), 600);
    }, true);
    window.addEventListener('mouseup', () => { c.style.transform = 'scale(1)'; }, true);
  });
`;

async function record(mode) {
  const profile = PROFILES[mode];
  const outDir = path.join(ROOT, 'demo', 'raw', mode);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  const context = await browser.newContext({
    ...profile.context,
    recordVideo: { dir: outDir, size: profile.video },
    locale: 'en-ZA',
    timezoneId: 'Africa/Johannesburg',
  });
  await context.addInitScript(CURSOR_SCRIPT);

  const t0 = Date.now();
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error('[pageerror]', e.message));

  const captions = [];
  const now = () => (Date.now() - t0) / 1000;
  let open = null;
  const caption = (text) => {
    if (open) open.end = now();
    open = text ? { text, start: now(), end: null } : null;
    if (open) captions.push(open);
  };
  const wait = (ms) => page.waitForTimeout(ms);

  const mouse = { x: profile.context.viewport.width / 2, y: profile.context.viewport.height / 2 };
  async function moveTo(x, y, steps = 22) {
    await page.mouse.move(x, y, { steps });
    mouse.x = x;
    mouse.y = y;
  }
  async function scrollIntoView(locator) {
    await locator.evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    await wait(900);
  }
  async function click(locator, { pause = 450 } = {}) {
    await locator.waitFor({ state: 'visible' });
    await scrollIntoView(locator);
    const box = await locator.boundingBox();
    await moveTo(box.x + box.width / 2, box.y + box.height / 2);
    await wait(180);
    await page.mouse.down();
    await wait(90);
    await page.mouse.up();
    await wait(pause);
  }
  async function type(locator, text, delay = 55) {
    await click(locator, { pause: 150 });
    await locator.pressSequentially(text, { delay });
    await wait(250);
  }
  async function slowScroll(distance, durationMs) {
    await page.evaluate(
      ([d, ms]) =>
        new Promise((resolve) => {
          document.documentElement.style.scrollBehavior = 'auto';
          const start = window.scrollY;
          const t = performance.now();
          const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
          const step = (n) => {
            const p = Math.min(1, (n - t) / ms);
            window.scrollTo(0, start + d * ease(p));
            if (p < 1) requestAnimationFrame(step);
            else {
              document.documentElement.style.scrollBehavior = '';
              resolve();
            }
          };
          requestAnimationFrame(step);
        }),
      [distance, durationMs],
    );
  }

  // ---------------------------------------------------------------- 1. landing
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await moveTo(mouse.x, mouse.y + 120, 1);
  caption('A luxury booking page for Saskia Fine Dining');
  await wait(3200);
  caption('Designed for phones, tablets and desktops');
  const galleryTop = await page.locator('#gallery').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  await slowScroll(galleryTop - 40, 3200);
  await wait(1200);
  await slowScroll(mode === 'mobile' ? 1500 : 560, 3200);
  await wait(900);
  await slowScroll(-(await page.evaluate(() => window.scrollY)), 1800);
  await wait(600);

  // ---------------------------------------------------------- 2. pick table
  caption('Guests book a table in seconds');
  await click(page.getByTestId('hero-book'), { pause: 1400 });
  await page.getByTestId('booking-form').waitFor();
  caption('Choose party size, date and time');
  await click(page.getByTestId('guests-plus'), { pause: 350 });
  await click(page.getByTestId('guests-plus'), { pause: 700 });

  const target = new Date();
  target.setDate(target.getDate() + 2);
  const targetIso = isoDate(target);
  const dateBtn = page.locator(`[data-date="${targetIso}"]`);
  if (!(await dateBtn.count())) await click(page.getByLabel('Next month'));
  await click(dateBtn, { pause: 900 });
  const slot = page.locator('[data-slot="19:00"]');
  await click((await slot.count()) ? slot : page.locator('[data-slot]').last(), { pause: 1200 });

  // ------------------------------------------------- 3. occasion & requests
  caption('Add guest details, the occasion and special requests');
  await type(page.locator('#full_name'), 'Amelia Khumalo');
  await type(page.locator('#phone'), '+27 82 555 0123', 45);
  await type(page.locator('#email'), 'amelia@example.com', 40);
  await click(page.locator('#occasion'), { pause: 200 });
  await page.locator('#occasion').selectOption('Birthday');
  await wait(800);
  await type(page.locator('#special_requests'), 'Celebrating my husband’s 40th - a quiet corner table and a candle on dessert, please.', 28);
  await wait(500);

  // ------------------------------------------------------------- 4. submit
  caption('No payment online - guests pay at the restaurant');
  await scrollIntoView(page.getByTestId('submit-booking'));
  await wait(1800);
  await click(page.getByTestId('submit-booking'), { pause: 300 });
  await page.getByTestId('confirmation').waitFor();
  await wait(1100);
  caption('Instant confirmation with a booking reference');
  const reference = (await page.getByTestId('booking-reference').textContent()).trim();
  const refBox = await page.getByTestId('booking-reference').boundingBox();
  await moveTo(refBox.x + refBox.width + 20, refBox.y + refBox.height / 2, 30);
  await wait(3000);
  await slowScroll(mode === 'mobile' ? 700 : 520, 2800);
  await wait(1800);

  // -------------------------------------------------------------- 5. admin
  caption('Staff sign in to a secure dashboard');
  await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle' });
  await wait(900);
  await type(page.locator('#email'), 'staff@saskia.demo', 40);
  await type(page.locator('#password'), 'demo1234', 60);
  await click(page.getByRole('button', { name: 'Sign in' }), { pause: 300 });
  await page.getByTestId('today-view').waitFor();
  await wait(1200);

  caption('Staff manage every reservation from one dashboard');
  await click(page.locator('[data-tab="reservations"]'), { pause: 900 });
  await click(page.locator('#f-sort'), { pause: 150 });
  await page.locator('#f-sort').selectOption('recent');
  await wait(900);
  const card = page.locator(`[data-reference="${reference}"]`);
  await scrollIntoView(card);
  caption(`The new booking ${reference} appears instantly`);
  const cardBox = await card.boundingBox();
  await moveTo(cardBox.x + cardBox.width * 0.35, cardBox.y + cardBox.height / 2, 30);
  await wait(2600);

  // ------------------------------------------------------------ 6. confirm
  caption('Confirm, edit or cancel with one tap');
  await click(card.locator('[data-action="confirm"]'), { pause: 2400 });

  caption('Block out dates or time slots and set capacity');
  await click(page.locator('[data-tab="availability"]'), { pause: 1200 });
  const blockDate = new Date();
  blockDate.setDate(blockDate.getDate() + 14);
  await click(page.locator('#b-date'), { pause: 200 });
  await page.locator('#b-date').fill(isoDate(blockDate));
  await wait(700);
  await type(page.locator('#b-reason'), 'Private function', 50);
  await click(page.getByRole('button', { name: 'Block whole day' }), { pause: 1500 });
  await scrollIntoView(page.getByTestId('blocked-list'));
  await wait(2200);
  await scrollIntoView(page.locator('#max-guests'));
  await wait(1500);

  caption("Today's bookings and total guests at a glance");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await wait(600);
  await click(page.locator('[data-tab="today"]'), { pause: 1500 });
  const total = page.getByTestId('today-total-guests');
  const tb = await total.boundingBox();
  await moveTo(tb.x + tb.width + 30, tb.y + tb.height / 2, 30);
  await wait(2200);
  await slowScroll(mode === 'mobile' ? 1400 : 700, 3500);
  await wait(1800);
  caption(null);

  const duration = now();
  await page.close();
  const video = page.video();
  await context.close();
  await browser.close();

  const videoPath = await video.path();
  fs.renameSync(videoPath, path.join(outDir, 'walkthrough.webm'));
  fs.writeFileSync(
    path.join(outDir, 'captions.json'),
    JSON.stringify({ mode, reference, duration, size: profile.output, captions }, null, 2),
  );
  console.log(`[${mode}] recorded ${duration.toFixed(1)}s, booking ${reference}`);
}

const modes = MODE === 'all' ? ['desktop', 'mobile'] : [MODE];
for (const m of modes) await record(m);
