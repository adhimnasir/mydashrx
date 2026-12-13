const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const out = __dirname + '/frames'; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/video.html'); await p.waitForTimeout(400);
  const fps = 30, dur = await p.evaluate(() => window.DURATION), n = Math.round(dur * fps);
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await p.evaluate(t => window.render(t), i / fps);
    await p.screenshot({ path: `${out}/f${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  console.log('frames', n, 'in', Math.round((Date.now() - t0) / 1000) + 's', 'errors:', errs.length ? errs : 'none');
  await b.close();
})();
