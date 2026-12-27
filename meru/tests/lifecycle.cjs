const {chromium, webkit} = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel: 'chrome'});
  const root = 'http://127.0.0.1:3000';
  const repo = '/studio/waypoint';
  const pr = repo + '/pulls/1';
  const page = await browser.newPage({baseURL: root, locale: 'zh-CN', viewport: {width: 390, height: 844}});
  const failures = [];
  page.on('pageerror', err => failures.push(err.message));
  page.setDefaultTimeout(6000);
  try {
    const api = async path => {
      const response = await page.request.get('/api/v1/repos' + repo + path);
      assert.equal(response.status(), 200);
      return response.json();
    };
    const pull = await api('/pulls/1');
    const reviews = await api('/pulls/1/reviews');
    assert.equal(pull.merged, true);
    assert(reviews.some(r => r.state === 'REQUEST_CHANGES' && r.comments_count > 0));
    assert(reviews.some(r => r.state === 'APPROVED' && r.user.login !== pull.user.login && r.commit_id === pull.head.sha));
    const rejected = await api('/actions/runs/8');
    assert.equal(rejected.conclusion, 'failure');
    for (const [id, sha] of [[9, pull.head.sha], [10, pull.merge_commit_sha]]) {
      const run = await api('/actions/runs/' + id);
      assert.equal(run.head_sha, sha);
      assert.equal(run.conclusion, 'success');
    }
    await page.goto(pr);
    const link = page.locator('.meru-review-box a');
    assert.equal(await link.getAttribute('href'), pr + '/files');
    if ((await link.innerText()).includes('评审')) failures.push('访客入口承诺了不可执行的评审操作');

    await page.goto('/user/login');
    await page.fill('#user_name', 'lin');
    await page.fill('#password', fs.readFileSync('.run/lin.password', 'utf8').trim());
    await page.locator('.signin button.primary').first().click();
    await page.waitForURL(root + '/');
    await page.goto(pr);
    const zone = page.locator('.dropzone:visible').last();
    const localized = await zone.getAttribute('data-text-default-message');
    if (await zone.locator('.dz-message button').innerText() !== localized) failures.push('附件上传提示没有使用页面语言');
    assert.match(await page.locator('.issue-state-label').innerText(), /已合并/);
    if ((await link.innerText()).includes('评审')) failures.push('已合并请求仍提示评审');
    await page.locator('.commit-status.tw-text-green').last().hover();
    const results = page.locator('.commit-status-list:visible .commit-status-item');
    await results.first().waitFor();
    const checks = await results.all();
    assert.equal(checks.length, 3);
    for (const row of checks) {
      const body = row.locator('.meru-check-result');
      if (await body.evaluate(el => el.scrollWidth > el.clientWidth + 1)) failures.push('手机端必需检查被截断');
      if (/Successful in|Failing after|Waiting for/.test(await row.innerText())) failures.push('内置检查的结果没有本地化');
    }
    await page.goto(repo + '/actions/runs/8');
    await page.locator('.meru-stage').first().waitFor();
    assert.equal(await page.locator('.meru-stage a').count(), 3);
    if (!/2 个依赖/.test(await page.locator('.graph-stats').innerText())) failures.push('两个并行任务的依赖数有误');
    await page.locator('.meru-stage a[data-status="failure"]').click();
    const test = page.locator('.job-step-summary').filter({hasText: '运行单元测试'});
    await test.waitFor();
    assert(await test.evaluate(el => el.classList.contains('selected')), '任务打开时应直接展开首个失败步骤');
    await page.getByText(/1000 米/).first().waitFor();
    await test.click();
    assert(!await test.evaluate(el => el.classList.contains('selected')));
    assert.deepEqual(failures, []);
    console.log('PASS review, mobile check results, Actions dependencies and failure logs');
  } finally {
    await browser.close();
  }
})();
