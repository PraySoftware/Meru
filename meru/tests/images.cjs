const {chromium, webkit, expect} = require('@playwright/test');
const fs = require('node:fs');

(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel: 'chrome'});
  const repo = '/studio/image-lab/src/branch/main/';
  const psd = repo + '山谷 dusk.PSD';
  try {
    const page = await browser.newPage({baseURL: 'http://127.0.0.1:3000', locale: 'zh-CN', viewport: {width: 1440, height: 1100}});
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const preview = page.locator('meru-preview');
    const frame = page.frameLocator('meru-preview iframe');
    const canvas = frame.locator('canvas');
    await page.goto(psd);
    await expect(preview).toHaveCount(0);
    await page.goto('/user/login');
    await page.fill('#user_name', 'studio');
    await page.fill('#password', fs.readFileSync('.run/studio.password', 'utf8').trim());
    await page.locator('.signin button.primary').first().click();
    await page.waitForURL('/');
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({colorScheme});
      await page.goto(psd);
      await expect(canvas).toBeVisible();
      await expect(frame.locator('#count')).toHaveText('4');
      await expect(frame.locator('html')).toHaveCSS('background-color', await page.locator('.page-content').evaluate(el => getComputedStyle(el).backgroundColor));
      await page.screenshot({path: '.run/preview-' + colorScheme + '.png'});
      if (await page.evaluate(() => document.fullscreenEnabled)) {
        await frame.locator('#fullscreen').click();
        await expect(frame.locator('#fullscreen')).toHaveAttribute('title', '退出全屏');
        await frame.locator('#fullscreen').click();
        await expect(frame.locator('#fullscreen')).toHaveAttribute('title', '全屏');
      }
      const sun = frame.getByRole('checkbox', {name: '显示 Sun'});
      const rendered = () => canvas.evaluate(el => el.toDataURL());
      const before = await rendered();
      await sun.uncheck();
      await expect.poll(async () => (await rendered()) !== before).toBe(true);
      await frame.locator('#resetLayers').click();
      await expect(sun).toBeChecked();
      await frame.locator('#plus').click();
      await frame.locator('#original').click();
      await expect(page.locator('.file-view')).toBeVisible();
      await preview.locator('button').click();
      await expect(canvas).toBeVisible();
    }
    await page.setViewportSize({width: 390, height: 844});
    await expect(frame.locator('#tree')).toBeVisible();
    await expect.poll(() => frame.locator('body').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
    await preview.scrollIntoViewIfNeeded();
    await page.screenshot({path: '.run/preview-mobile.png'});
    await page.goto(repo + 'Pages.asd');
    await expect(canvas).toBeVisible();
    const first = await canvas.getAttribute('data-page');
    await frame.locator('#pages').selectOption({index: 1});
    await expect(canvas).not.toHaveAttribute('data-page', first);
    for (const name of ['Paint.asd', 'logo.svg', 'sunset.png']) {
      await page.goto(repo + name);
      await expect(canvas).toBeVisible();
    }
    await page.route('**/raw/**/layers8.psd', route => route.fulfill({body: 'invalid PSD'}));
    await page.goto(repo + 'layers8.psd');
    await expect(frame.locator('output')).not.toBeEmpty();
    await frame.locator('#original').click();
    await expect(page.locator('.file-view')).toBeVisible();
    await page.route('**/raw/**/Paint.asd', route => route.fulfill({status: 403, body: ''}));
    await page.goto(repo + 'Paint.asd');
    await expect(preview).toContainText('HTTP 403');
    await expect(page.locator('.file-view')).toBeVisible();
    await page.goto('/studio/waypoint/src/branch/main/README.md');
    await expect(page.locator('.file-view')).toBeVisible();
    await expect(preview.locator('iframe')).toHaveCount(0);
    expect(errors).toEqual([]);
    console.log('图片预览检查通过');
  } finally {
    await browser.close();
  }
})();
