// Automated WCAG 2.1 A/AA audit with axe-core + Playwright.
// Run with: docker compose up -d   then   ./tests/run-audit.sh
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const BASE = process.env.BASE_URL || 'http://host.docker.internal:8080';
const pages = ['/', '/government', '/elections', '/taxes', '/park', '/cemeteries',
  '/news', '/news/office-hours', '/township-hall', '/contact', '/accessibility', '/does-not-exist'];
const viewports = [{ name: 'desktop', width: 1280, height: 900 }, { name: 'mobile-320', width: 320, height: 640 }];

const browser = await chromium.launch();
let failures = 0;

for (const vp of viewports) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(BASE + p, { waitUntil: 'networkidle' });
    const r = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    // WCAG 1.4.10 Reflow: no horizontal scrolling at 320px
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const h1s = await page.locator('h1').count();
    const title = await page.title();
    const issues = r.violations.length + (overflow ? 1 : 0) + (h1s !== 1 ? 1 : 0);
    failures += issues;
    console.log(`${issues ? 'FAIL' : 'PASS'} [${vp.name}] ${p}  "${title}"${overflow ? '  (horizontal overflow!)' : ''}${h1s !== 1 ? `  (${h1s} h1s)` : ''}`);
    for (const v of r.violations) {
      console.log(`   - ${v.id} (${v.impact}): ${v.help}`);
      v.nodes.slice(0, 3).forEach((n) => console.log(`       ${n.target.join(' ')}`));
    }
  }
  await ctx.close();
}

// Keyboard checks
const page = await (await browser.newContext()).newPage();
await page.goto(BASE + '/contact', { waitUntil: 'networkidle' });
await page.keyboard.press('Tab');
const first = await page.evaluate(() => document.activeElement.textContent.trim());
console.log(`${first === 'Skip to main content' ? 'PASS' : 'FAIL'} first Tab stop is skip link ("${first}")`);
if (first !== 'Skip to main content') failures++;

// Submitting an empty form should move focus to the error summary
await page.click('button[type=submit]');
const focused = await page.evaluate(() => document.activeElement.className);
console.log(`${focused.includes('error-summary') ? 'PASS' : 'FAIL'} empty submit focuses error summary`);
if (!focused.includes('error-summary')) failures++;
const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
console.log(`${r.violations.length ? 'FAIL' : 'PASS'} contact form in error state`);
r.violations.forEach((v) => console.log(`   - ${v.id}: ${v.help}`));
failures += r.violations.length;

// Client-side navigation moves focus to the new page's h1
await page.click('nav a[href="/taxes"]');
await page.waitForURL('**/taxes');
const tag = await page.evaluate(() => document.activeElement.tagName + ':' + document.activeElement.textContent);
console.log(`${tag.startsWith('H1') ? 'PASS' : 'FAIL'} route change focuses heading (${tag})`);
if (!tag.startsWith('H1')) failures++;

// Home page Township Hall slideshow: auto-advances, can be paused (WCAG 2.2.2),
// and respects reduced motion
const ssCtx = await browser.newContext();
const ss = await ssCtx.newPage();
await ss.clock.install();
await ss.goto(BASE + '/', { waitUntil: 'networkidle' });
const photo = ss.locator('.slideshow img');
const toggle = ss.locator('.slideshow button');
const alt0 = await photo.getAttribute('alt');
await ss.clock.runFor(6500);
const alt1 = await photo.getAttribute('alt');
const okAuto = alt0 && alt1 && alt0 !== alt1;
console.log(`${okAuto ? 'PASS' : 'FAIL'} slideshow auto-advances and every photo has alt text`);
if (!okAuto) failures++;
await toggle.focus();
await ss.keyboard.press('Enter');
const label = (await toggle.textContent()).trim();
await ss.clock.runFor(20000);
const okPause = label.includes('Play slideshow') && (await photo.getAttribute('alt')) === alt1;
console.log(`${okPause ? 'PASS' : 'FAIL'} slideshow Pause button works by keyboard and stops it ("${label}")`);
if (!okPause) failures++;
await ssCtx.close();
const rmCtx = await browser.newContext({ reducedMotion: 'reduce' });
const rm = await rmCtx.newPage();
await rm.clock.install();
await rm.goto(BASE + '/', { waitUntil: 'networkidle' });
const rmAlt = await rm.locator('.slideshow img').getAttribute('alt');
await rm.clock.runFor(20000);
const okRm = (await rm.locator('.slideshow img').getAttribute('alt')) === rmAlt
  && (await rm.locator('.slideshow button').textContent()).includes('Play slideshow');
console.log(`${okRm ? 'PASS' : 'FAIL'} slideshow does not auto-play with reduced motion`);
if (!okRm) failures++;
await rmCtx.close();

// Township Park slideshow: Previous/Next by keyboard, wraps, announces photo + description
const pk = await (await browser.newContext()).newPage();
await pk.goto(BASE + '/park', { waitUntil: 'networkidle' });
const pLive = pk.locator('.slideshow [aria-live="polite"]');
const pNext = pk.getByRole('button', { name: 'Next photo' });
const pPrev = pk.getByRole('button', { name: 'Previous photo' });
const pSaid = async () => (await pLive.textContent()).replace(/\s+/g, ' ').trim();
await pNext.focus();
await pk.keyboard.press('Enter');
const p1 = await pSaid();
const okP1 = /^Photo 2 of \d+\. \S/.test(p1);
console.log(`${okP1 ? 'PASS' : 'FAIL'} park slideshow Next announces photo + description ("${p1.slice(0, 40)}")`);
if (!okP1) failures++;
await pPrev.focus();
await pk.keyboard.press('Enter');
await pk.keyboard.press('Space');
const p2 = await pSaid();
const keep = await pPrev.evaluate((el) => el === document.activeElement);
const okP2 = keep && /^Photo (\d+) of \1\./.test(p2);
console.log(`${okP2 ? 'PASS' : 'FAIL'} park slideshow Previous wraps to last photo and keeps focus ("${p2.slice(0, 20)}")`);
if (!okP2) failures++;

await browser.close();
console.log(failures ? `\n${failures} issue(s) found` : '\nAll accessibility checks passed');
process.exit(failures ? 1 : 0);
