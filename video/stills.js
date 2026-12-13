const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + __dirname + '/video.html'); await p.waitForTimeout(300);
  const times = process.argv.slice(2).map(Number);
  for (const t of times) { await p.evaluate(t => window.render(t), t); await p.screenshot({ path: `${__dirname}/still-${t}.jpg`, type: 'jpeg', quality: 85 }); }
  console.log('errors:', errs.length ? errs : 'none'); await b.close();
})();
