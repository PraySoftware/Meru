const {chromium, webkit} = require('@playwright/test');
const assert = require('node:assert/strict');

(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel: 'chrome'});
  const page = await browser.newPage({locale: 'zh-CN', baseURL: 'http://127.0.0.1:3000'});
  page.setDefaultTimeout(4000);
  const failures = [];
  async function check(path, test) {
    try {
      assert.equal((await page.goto(path)).status(), 200);
      await test();
      console.log('PASS', path);
    } catch (err) {
      failures.push([path, err.message]);
    }
  }
  try {
    for (const path of ['/maplab', '/studio']) {
      await check(path, async () => {
        assert(await page.locator('#meru-nav a[href*="projects"]').isVisible(), '项目入口在左侧可用');
        await page.locator('#meru-nav a[href*="projects"]').click();
        assert(page.url().endsWith('/-/projects'));
      });
    }
    await check('/user/login', async () => {
      const box = await page.locator('.signin input[type="checkbox"]').first().boundingBox();
      assert(box.height < 25, '登录表单的复选框应与文字对齐');
    });
    await check('/studio/atlas/actions', async () => {
      const statusLinks = page.locator('.meru-run-history a');
      assert.equal(await statusLinks.count(), 6);
      await statusLinks.first().click();
      assert(page.url().endsWith('/runs/6'));
    });
    await check('/studio/atlas', async () => {
      const filter = page.locator('#meru-filter');
      assert(await filter.isVisible(), '可按名称过滤当前目录');
      const rows = page.locator('.repo-file-item:visible .entry-name');
      const count = await rows.count();
      await filter.fill('readME');
      assert.deepEqual(await rows.allTextContents(), ['README.md']);
      await filter.press('Escape');
      assert.equal(await rows.count(), count);
    });
    await check('/studio/atlas/pulls/8/files', async () => {
      const files = page.locator('.diff-file-box');
      assert.equal(await files.count(), 4);
      assert(await page.locator('[data-review-next]').isVisible(), '可在文件间导航');
      await page.locator('[data-review-next]').click();
      await page.waitForFunction(() => document.activeElement.closest('.diff-file-box') === document.querySelectorAll('.diff-file-box')[1]);
      const second = await files.nth(1).locator('.diff-file-header').boundingBox();
      const tools = await page.locator('.diff-detail-box').boundingBox();
      assert(second.y >= tools.y + tools.height - 1);
      assert(tools.y >= (await page.locator('#navbar').boundingBox()).height);
      for (const position of [2, 3, 2, 1, 0]) {
        const previous = await files.evaluateAll(items => items.findIndex(item => item.contains(document.activeElement)));
        await page.locator(position > previous ? '[data-review-next]' : '[data-review-prev]').click();
        assert.equal(await files.evaluateAll(items => items.findIndex(item => item.contains(document.activeElement))), position);
      }
    });
    await check('/studio/atlas/actions/runs/6', async () => {
      await page.locator('.workflow-graph').waitFor();
      const stages = page.locator('.meru-stage');
      assert.equal(await stages.count(), 3);
      assert.deepEqual(await stages.nth(1).locator('a').evaluateAll(links => links.map(link => link.pathname.split('/').pop()).sort()), ['7', '8']);
      await page.getByRole('button', {name: '依赖图', exact: true}).click();
      const graph = page.locator('.graph-container');
      assert(await graph.isVisible());
      const graphBounds = await graph.boundingBox();
      const svgBounds = await graph.locator('svg.graph-svg').boundingBox();
      assert(svgBounds.width > graphBounds.width * 0.9, '适配后的示例图应充分利用可用宽度');
      const right = await graph.locator('.job-node-group').evaluateAll(nodes => Math.max(...nodes.map(node => node.getBoundingClientRect().right)));
      assert(right <= graphBounds.x + graphBounds.width, '首次查看依赖图时最右侧任务应完整显示');
      await page.locator('.graph-controls button').last().click();
      const zoom = await graph.locator('svg.graph-svg').evaluate(svg => svg.style.transform);
      await page.getByRole('button', {name: '阶段', exact: true}).click();
      await page.getByRole('button', {name: '依赖图', exact: true}).click();
      assert.equal(await graph.locator('svg.graph-svg').evaluate(svg => svg.style.transform), zoom);
      await page.getByRole('button', {name: '阶段', exact: true}).click();
      await stages.nth(2).locator('a').click();
      await page.locator('.job-step-summary').first().waitFor();
      assert(page.url().endsWith('/jobs/9'));
    });
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
})();
