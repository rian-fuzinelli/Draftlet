// End-to-end smoke test for the editor. Run with the dev or preview server up:
//   node e2e/smoke.cjs http://localhost:5173/app/
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const url = process.argv[2] ?? 'http://localhost:4173/app/';
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const mod = 'Control';
  const step = (s) => console.log('✓', s);

  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('.cm-content');
  assert.equal(await page.locator('.doclist__item').count(), 1);
  assert.match(await page.locator('.prose h1').first().innerText(), /Welcome to Draftlet/);
  step('first visit opens the welcome draft');

  // New draft with Alt+N, type, format
  await page.keyboard.press('Alt+KeyN');
  await page.waitForFunction(() => document.querySelectorAll('.doclist__item').length === 2);
  await page.locator('.cm-content').click();
  await page.keyboard.type('# Trip notes\n\nPack ');
  await page.keyboard.press(`${mod}+b`);
  await page.keyboard.type('socks');
  await page.waitForTimeout(300);
  assert.ok((await page.locator('.prose strong').allInnerTexts()).includes('socks'));
  step('new draft + typing + Ctrl+B renders bold in preview');

  await page.keyboard.press('End');
  await page.keyboard.type(' and ');
  await page.keyboard.press(`${mod}+k`);
  await page.keyboard.type('map');
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.prose a').first().innerText(), 'map');
  step('Ctrl+K inserts a link');

  // Toolbar buttons
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: /^Table/ }).click();
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.prose table').count(), 1);
  await page.getByRole('button', { name: /^Code block/ }).click();
  await page.waitForTimeout(250);
  assert.ok((await page.locator('.prose pre').count()) >= 1);
  step('toolbar inserts a table and a code block');

  // Sanitizing
  await page.keyboard.press(`${mod}+End`);
  await page.keyboard.type('\n\n<img src=x onerror="window.__pwned=1"><script>window.__pwned=2</script>');
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => window.__pwned), undefined);
  assert.equal(await page.locator('.prose script').count(), 0);
  step('raw HTML is sanitized');

  // Rename via title field
  const title = page.getByLabel('Draft title');
  await title.fill('Lisbon trip');
  await title.press('Enter');
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.doclist__item.is-active .doclist__name').innerText(), 'Lisbon trip');
  step('rename via the title');

  // Save + persistence
  await page.keyboard.press(`${mod}+s`);
  await page.waitForSelector('text=Saved in this browser.');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('.cm-content');
  assert.equal(await page.getByLabel('Draft title').inputValue(), 'Lisbon trip');
  assert.ok((await page.locator('.cm-content').innerText()).includes('Pack **socks**'));
  step('Ctrl+S + reload restores the draft');

  // Duplicate
  await page.locator('.doclist__item.is-active .doclist__more button').click();
  await page.getByRole('menuitem', { name: 'Duplicate' }).click();
  await page.waitForTimeout(200);
  assert.equal(await page.getByLabel('Draft title').inputValue(), 'Lisbon trip (copy)');
  step('duplicate');

  // Delete + undo + restore + purge
  await page.locator('.doclist__item.is-active .doclist__more button').click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.doclist__item').count(), 2);
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.doclist__item').count(), 3);
  await page.locator('.doclist__item.is-active .doclist__more button').click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await page.getByRole('button', { name: /Recently deleted/ }).click();
  await page.getByRole('button', { name: 'Restore' }).click();
  await page.waitForTimeout(200);
  assert.equal(await page.locator('.doclist__item').count(), 3);
  step('delete, undo, restore from Recently deleted');

  // Export
  const exportOne = async (label, ext) => {
    await page.getByRole('button', { name: 'Export' }).click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('menuitem', { name: new RegExp(label) }).click()]);
    assert.equal(dl.suggestedFilename(), `lisbon-trip-copy.${ext}`);
    const path = await dl.path();
    return require('node:fs').readFileSync(path, 'utf8');
  };
  const md = await exportOne('Markdown', 'md');
  assert.ok(md.startsWith('# Trip notes'));
  const html = await exportOne('HTML page', 'html');
  assert.ok(html.startsWith('<!doctype html>') && html.includes('<strong>socks</strong>') && html.includes('<style>'));
  assert.ok(!html.includes('onerror') && !html.includes('<script'));
  step('export .md (source) and .html (standalone, sanitized)');

  // Modes + toggle preview
  await page.getByRole('radio', { name: 'Read' }).click();
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.workspace--read').count(), 1);
  await page.keyboard.press('Alt+KeyP');
  assert.equal(await page.locator('.workspace--split').count(), 1);
  await page.keyboard.press(`${mod}+Shift+KeyP`);
  assert.equal(await page.locator('.workspace--write').count(), 1);
  step('Write / Split / Read and preview toggle');

  // Theme + shortcuts dialog
  await page.getByRole('button', { name: /dark theme/ }).click();
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'night');
  await page.keyboard.press(`${mod}+/`);
  await page.waitForSelector('dialog[open]');
  await page.keyboard.press('Escape');
  step('theme switch and shortcuts dialog');

  // Mobile
  const m = await browser.newPage({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true });
  await m.goto(url, { waitUntil: 'networkidle' });
  await m.waitForSelector('.cm-content');
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 0, `horizontal overflow ${overflow}px`);
  assert.equal(await m.getByRole('radio', { name: 'Split' }).count(), 0);
  await m.getByRole('radio', { name: 'Preview' }).click();
  assert.equal(await m.locator('.workspace--read').count(), 1);
  step('mobile: single pane, no horizontal overflow');

  assert.deepEqual(errors, []);
  console.log('\nAll smoke checks passed.');
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
