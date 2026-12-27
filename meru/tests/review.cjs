const {chromium, webkit} = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel: 'chrome'});
  try {
    for (const account of ['studio', 'lin']) {
      const page = await browser.newPage({locale: 'zh-CN', baseURL: 'http://127.0.0.1:3000', viewport: {width: 1440, height: 980}});
      page.setDefaultTimeout(6500);
      await page.goto('/user/login');
      await page.fill('#user_name', account);
      await page.fill('#password', fs.readFileSync('.run/' + account + '.password', 'utf8').trim());
      await page.locator('.signin button.primary').first().click();
      await page.waitForURL('http://127.0.0.1:3000/');
      await page.goto('/studio/atlas/pulls/8/files');
      await page.locator('#review-box button').click();
      const form = page.locator('form[action$="reviews/submit"]:visible');
      await form.waitFor();
      assert.equal(await form.locator('button[value="approve"]').isEnabled(), account !== 'studio');
      assert.equal(await form.locator('button[value="reject"]').isEnabled(), account !== 'studio');
      assert(await form.locator('button[value="comment"]').isEnabled());
      if (process.env.CAPTURE && account === 'lin') await page.screenshot({path: process.env.CAPTURE, animations: 'disabled'});
      console.log('PASS review permissions', account);
      await form.locator('.close').click();
      await page.setViewportSize({width: 390, height: 844});
      await page.locator('#review-box button').click();
      await form.waitFor();
      const approve = await form.locator('button[value="approve"]').boundingBox();
      assert(approve.y > 0 && approve.y + approve.height <= 844, '小屏评审按钮应在视口内');
      if (account === 'studio') {
        await page.goto('/studio/atlas/pulls/8');
        await page.locator('.merge-button > button').click();
        const branch = await page.locator('label[for="delete-branch-after-merge"]').boundingBox();
        assert(branch.width >= 250, '小屏合并表单应为删除分支选项保留独立一行');
        await page.locator('.merge-cancel').click();
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
})();
