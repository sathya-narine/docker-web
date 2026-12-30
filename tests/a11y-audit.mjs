// Automated WCAG 2.1 A/AA audit with axe-core + Playwright.
// Run with: ./tests/run-audit.sh   (checks the live GitHub Pages site)
// To check another copy: BASE_URL=http://host.docker.internal:4000/docker-web ./tests/run-audit.sh
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const BASE = process.env.BASE_URL || 'https://sathya-narine.github.io/docker-web';
const pages = ['/', '/government/', '/government/minutes/', '/elections/', '/taxes/', '/park/', '/cemeteries/',
  '/news/', '/news/month/', '/news/article/', '/township-hall/', '/contact/', '/accessibility/', '/does-not-exist/'];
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
await page.goto(BASE + '/contact/', { waitUntil: 'networkidle' });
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

// A filled-in form can't be sent yet (no server): the page must say so and move focus there
await page.selectOption('#recipient', 'general');
await page.fill('#name', 'Test Person');
await page.fill('#email', 'test@example.com');
await page.fill('#message', 'Hello');
await page.click('button[type=submit]');
const notice = await page.evaluate(() => {
  const el = document.activeElement;
  return el.matches('[data-form-unavailable]') && !el.hidden ? el.textContent.replace(/\s+/g, ' ').trim() : '';
});
console.log(`${notice ? 'PASS' : 'FAIL'} valid submit says message was not sent and focuses it ("${notice.slice(0, 45)}")`);
if (!notice) failures++;

// Nav marks the current page (aria-current) on real page loads
await page.click('nav a:text-is("Taxes")');
await page.waitForURL('**/taxes/');
const current = await page.locator('nav a[aria-current="page"]').textContent();
console.log(`${current === 'Taxes' ? 'PASS' : 'FAIL'} nav marks the current page ("${current}")`);
if (current !== 'Taxes') failures++;

// Phone width: Menu button opens the nav, Escape closes it and returns focus (WCAG 2.1.2)
const mob = await (await browser.newContext({ viewport: { width: 375, height: 800 } })).newPage();
await mob.goto(BASE + '/', { waitUntil: 'networkidle' });
const menu = mob.locator('.menu-toggle');
await menu.click();
const opened = await mob.locator('#primary-nav').isVisible();
await mob.keyboard.press('Escape');
const closed = !(await mob.locator('#primary-nav').isVisible());
const back = await menu.evaluate((el) => el === document.activeElement && el.getAttribute('aria-expanded') === 'false');
const okMenu = opened && closed && back;
console.log(`${okMenu ? 'PASS' : 'FAIL'} mobile menu opens, Escape closes it and returns focus`);
if (!okMenu) failures++;

// Without JavaScript, pages still show their content and the menu links
const nojs = await (await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } })).newPage();
await nojs.goto(BASE + '/government/', { waitUntil: 'networkidle' });
const navShown = await nojs.locator('#primary-nav').isVisible();
const fallback = await nojs.locator('[data-upcoming-meetings]').textContent();
const okNoJs = navShown && fallback.includes('Second Monday');
console.log(`${okNoJs ? 'PASS' : 'FAIL'} works without JavaScript (menu links visible, meeting schedule shown)`);
if (!okNoJs) failures++;

// News (from the Google Sheet) finishes loading and shows a list or a clear message
const nw = await (await browser.newContext()).newPage();
await nw.goto(BASE + '/news/month/', { waitUntil: 'networkidle' });
await nw.waitForSelector('main [data-news-month][aria-busy="false"]', { timeout: 15000 }).catch(() => {});
const newsState = await nw.evaluate(() => {
  const box = document.querySelector('main [data-news-month]');
  if (!box || box.getAttribute('aria-busy') !== 'false') return 'still loading';
  if (box.querySelector('.news-list')) return box.querySelectorAll('.news-item').length + ' article(s)';
  return box.textContent.trim();
});
const okNews = newsState !== 'still loading' && !newsState.startsWith('News could not be loaded');
console.log(`${okNews ? 'PASS' : 'FAIL'} news loads from the sheet ("${newsState.slice(0, 50)}")`);
if (!okNews) failures++;

// All news lists the current month, then past months found from the sheet's tab names
await nw.goto(BASE + '/news/', { waitUntil: 'networkidle' });
await nw.waitForSelector('[data-news-months][aria-busy="false"]', { timeout: 15000 }).catch(() => {});
const months = await nw.locator('[data-news-months] a').allTextContents();
const okMonths = months[0] === 'Current month news' && !(await nw.locator('[data-news-months] .notice').count());
console.log(`${okMonths ? 'PASS' : 'FAIL'} news months load ("${months.join(', ')}")`);
if (!okMonths) failures++;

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
await pk.goto(BASE + '/park/', { waitUntil: 'networkidle' });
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
