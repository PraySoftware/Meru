const {chromium, webkit} = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel: 'chrome'});
  const root = 'http://127.0.0.1:3000';
  const repo = '/studio/waypoint';
  const destinations = {repo: repo + '/settings', user: '/user/settings', admin: '/-/admin'};
  try {
    for (const account of ['', 'lin', 'studio']) {
      const page = await browser.newPage({baseURL: root, locale: 'zh-CN', viewport: {width: 1440, height: 800}});
      page.setDefaultTimeout(5000);
      const sidebar = page.locator('#meru-nav');
      const entries = sidebar.locator('.meru-settings a');
      const check = async keys => {
        assert.deepEqual(await entries.evaluateAll(els => els.map(el => el.pathname)), keys.map(k => destinations[k]));
      };
      if (account) {
        await page.goto('/user/login');
        await page.fill('#user_name', account);
        await page.fill('#password', fs.readFileSync('.run/' + account + '.password', 'utf8').trim());
        await page.locator('.signin button.primary').first().click();
        await page.waitForURL(root + '/');
        await check(account === 'studio' ? ['user', 'admin'] : ['user']);
      }
      assert.equal((await page.goto(repo)).status(), 200);
      await check(account === 'studio' ? ['repo', 'user', 'admin'] : account ? ['user'] : []);
      assert.equal(await sidebar.locator('a[href="' + destinations.repo + '"]').count(), account === 'studio' ? 1 : 0);
      if (account === 'studio') {
        await page.setViewportSize({width: 1280, height: 590});
        await page.goto(repo + '/activity');
        const active = sidebar.locator('a[aria-current="page"]');
        const checkTop = await entries.first().boundingBox();
        const item = await active.boundingBox();
        assert(item.y + item.height <= checkTop.y, '当前菜单项应出现在设置区上方');
        for (const [key, path] of Object.entries(destinations)) {
          await page.goto(repo);
          await page.setViewportSize({width: 1280, height: 640});
          const target = sidebar.locator('.meru-settings a[href="' + path + '"]');
          const rect = await target.boundingBox();
          assert(rect.y >= 54 && rect.y + rect.height <= 640);
          await target.click();
          await page.waitForURL(root + path);
          assert.equal(await sidebar.locator('.meru-settings [aria-current="location"]').getAttribute('href'), path, key);
        }
      }
      await page.setViewportSize({width: 390, height: 720});
      await page.goto(repo);
      await page.locator('.meru-toggle').click();
      await sidebar.waitFor();
      await check(account === 'studio' ? ['repo', 'user', 'admin'] : account ? ['user'] : []);
      await page.keyboard.press('Escape');
      await sidebar.waitFor({state: 'hidden'});
      await page.close();
      console.log('PASS', account || 'guest');
    }
  } finally {
    await browser.close();
  }
})();
