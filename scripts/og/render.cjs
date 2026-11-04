const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto('file://' + __dirname + '/og.html');
  await p.screenshot({ path: require('path').resolve(process.argv[2]) });
  await b.close();
})();
