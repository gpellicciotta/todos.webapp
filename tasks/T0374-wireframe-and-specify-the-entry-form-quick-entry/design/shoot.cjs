const { createRequire } = require('module');
const req = createRequire(process.argv[2] + '/package.json');
const { chromium } = req('playwright');
const page_url = 'file:///' + process.argv[2] + '/docs/design/entry-proposal.local.html';
const states = { 'row-clicks': ['list', 'logged', 'unchecked'], 'quick-entry': ['times', 'time', 'amount', 'food', 'food-search', 'food-amount', 'reading', 'edit-inline'], 'status-entries': ['today', 'adding', 'editing', 'yesterday', 'verdict', 'select', 'week', 'time-only', 'edit-run', 'edit-gone', 'edit-legacy', 'actions'], 'history-edit': ['daily'] };
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1700, height: 1100 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('requestfailed', (r) => errors.push('failed ' + r.url()));
  await page.goto(page_url);
  for (const theme of process.argv[3] === 'dark' ? ['dark'] : ['light']) {
    await page.click(`[data-wf-theme="${theme}"]`);
    for (const [screen, list] of Object.entries(states)) {
      for (const st of list) {
        await page.evaluate((h) => { location.hash = h; }, `#${screen}/${st}`);
        await page.waitForFunction((v) => document.documentElement.dataset.wfReady === v, `${screen}/${st}/${theme}`, { timeout: 10000 });
        const overflow = await page.evaluate(() => [...document.querySelectorAll('iframe')].map((f) => f.contentDocument.documentElement.scrollWidth > f.contentDocument.documentElement.clientWidth));
        if (overflow.some(Boolean)) errors.push(`horizontal scroll ${screen}/${st} ${overflow}`);
        await page.locator('#wf-frames').screenshot({ path: `shots/${theme}-${screen}-${st}.png` });
      }
    }
  }
  console.log(errors.length ? errors.join('\n') : 'no errors');
  await browser.close();
})();
