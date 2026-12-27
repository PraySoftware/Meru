const assert = require('node:assert/strict');
const {chromium, webkit} = require('@playwright/test');

(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel: 'chrome'});
  try {
    const page = await browser.newPage({locale: 'zh-CN', colorScheme: 'dark', viewport: {width: 1512, height: 744}});
    await page.goto('http://127.0.0.1:3000/explore/repos');
    const bounds = () => page.evaluate(() => {
      const bar = document.querySelector('#navbar').getBoundingClientRect();
      const side = document.querySelector('#meru-nav').getBoundingClientRect();
      return [bar.top, bar.bottom - side.top];
    });
    const initial = await bounds();
    // 模拟触控板在滚动边界拉动文档，固定在视口的元素不随文档移动。
    await page.evaluate(() => { document.body.style.paddingTop = '119px'; });
    if (process.env.CAPTURE) await page.screenshot({path: process.env.CAPTURE});
    assert.deepEqual(await bounds(), initial, '顶部回弹时导航栏与侧栏必须保持对齐');
    await page.evaluate(() => { document.body.style.paddingTop = ''; });
    for (const delta of [3000, -5000, 4800, -4800]) {
      await page.mouse.move(900, 460);
      await page.mouse.wheel(0, delta);
      await page.waitForFunction((direction) => direction < 0 ? scrollY === 0 : scrollY > 0, delta);
      assert.deepEqual(await bounds(), initial);
    }
    console.log('PASS top pull and fast scrolling');
  } finally {
    await browser.close();
  }
})();
