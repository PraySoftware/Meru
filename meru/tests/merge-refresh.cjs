const {chromium, webkit} = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel: 'chrome'});
  try {
    const root = 'http://127.0.0.1:3000';
    const page = await browser.newPage({baseURL: root, locale: 'zh-CN'});
    page.setDefaultTimeout(6000);
    await page.goto('/user/login');
    await page.fill('#user_name', 'studio');
    await page.fill('#password', fs.readFileSync('.run/studio.password', 'utf8').trim());
    await page.locator('.signin button.primary').first().click();
    await page.waitForURL(root + '/');

    // 开发实例首次加载时主动刷新合并面板。保留真实响应，等填写表单后才交给页面。
    let send;
    const hold = new Promise(resolve => { send = resolve });
    await page.route('**/pulls/8/merge_box', async route => {
      const response = await route.fetch();
      await hold;
      await route.fulfill({response});
    }, {times: 1});
    const pending = page.waitForRequest('**/pulls/8/merge_box');
    await page.goto('/studio/atlas/pulls/8');
    await pending;
    await page.locator('.merge-button > button').click();
    const title = page.locator('[name=merge_title_field]');
    const draft = '本地测试合并草稿';
    await title.fill(draft);
    const finished = page.waitForEvent('requestfinished', req => req.url().endsWith('/pulls/8/merge_box'));
    send();
    await finished;
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert(await title.isVisible(), '在途的自动刷新不能关闭合并表单');
    assert.equal(await title.inputValue(), draft);
    await page.locator('.merge-cancel').click();
    console.log('PASS merge draft survives a delayed refresh');
  } finally {
    await browser.close();
  }
})();
