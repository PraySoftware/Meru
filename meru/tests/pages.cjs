const fs = require('node:fs');
const {chromium} = require('@playwright/test');
const assert = require('node:assert/strict');

const root = 'http://127.0.0.1:3000';
const repo = '/studio/atlas';
const publicPaths = [
  '/', '/explore/repos', '/explore/users', '/explore/organizations', '/user/login', '/user/forgot_password',
  '/studio', '/studio?tab=activity', '/studio?tab=stars', '/studio/-/projects', '/studio/-/packages',
  '/maplab', '/maplab/-/projects', '/maplab/-/packages', '/api/swagger', '/maplab/tiles', '/missing-meru-page',
  ...['', '/pulls', '/pulls/8', '/pulls/8/commits', '/pulls/8/files', '/issues', '/issues/7', '/labels', '/milestones',
    '/actions', '/actions/runs/6', '/actions/runs/6/jobs/7', '/actions/job_queue', '/actions?workflow=check.yml', '/actions?status=2',
    '/projects', '/wiki', '/releases', '/tags', '/branches', '/activity', '/packages', '/commits/branch/main',
    '/src/branch/main/src', '/src/branch/main/src/project.js', '/graph', '/watchers', '/stars', '/forks'].map(path => repo + path),
];
const privatePaths = [
  '/', '/notifications', '/notifications/subscriptions', '/notifications/watching', '/issues', '/pulls', '/milestones',
  '/repo/create', '/repo/migrate', '/repo/migrate?service_type=1', '/org/create', '/org/maplab/teams', '/org/maplab/members',
  '/org/maplab/settings', '/user/settings', '/-/admin', repo + '/settings', repo + '/issues/new',
  repo + '/pulls/8/files', repo + '/actions/runs/6', repo + '/actions', repo + '/pulls/8', repo + '/releases/new',
];

(async () => {
  const browser = await chromium.launch({channel: 'chrome'});
  const problems = [];
  const counts = [];
  try {
    for (const signed of [false, true]) {
      const ctx = await browser.newContext({baseURL: root, locale: 'zh-CN', colorScheme: signed ? 'light' : 'dark'});
      const paths = new Set(signed ? privatePaths : publicPaths);
      if (signed) {
        const login = await ctx.newPage();
        await login.goto('/user/login');
        await login.fill('#user_name', 'studio');
        await login.fill('#password', fs.readFileSync('.run/studio.password', 'utf8').trim());
        await login.locator('.signin button.primary').first().click();
        await login.waitForURL(root + '/');
        for (const path of ['/-/admin', '/user/settings', '/org/maplab/settings', repo + '/settings']) {
          await login.goto(path);
          for (const href of await login.locator('#meru-nav .flex-container-nav a[href]').evaluateAll(links => links.map(a => a.pathname))) {
            if (href.startsWith(path + '/')) paths.add(href);
          }
        }
        await login.close();
      }
      const pending = [...paths];
      async function worker() {
        const page = await ctx.newPage();
        page.setDefaultTimeout(8500);
        page.on('pageerror', error => problems.push([page.url(), 'js', error.message]));
        page.on('console', entry => {
          if (entry.type() === 'error' && !page.url().includes('missing-meru-page')) problems.push([page.url(), 'console', entry.text().slice(0, 110)]);
        });
        while (pending.length) {
          const path = pending.shift();
          try {
            const response = await page.goto(path);
            assert.equal(response.status(), path === '/missing-meru-page' ? 404 : 200);
            await page.locator('#meru-ui, link[href$="/css/meru.css"]').first().waitFor({state: 'attached'});
            if (path.endsWith('/runs/6')) await page.locator('.meru-stages').waitFor();
            if (path.endsWith('/jobs/7')) await page.locator('.job-step-summary').first().waitFor();
            if (signed && ['/repo/create','/repo/migrate','/org/create','/repo/migrate?service_type=1'].includes(path)) {
              assert.equal(await page.locator('#meru-nav a[href="/repo/create"]').count(), 1, '创建与迁移可以互相切换');
            }
            for (const width of [1440, 1024, 768, 390]) {
              await page.setViewportSize({width, height: 850});
              const result = await page.evaluate(() => {
                const nav = document.querySelector('#navbar');
                const side = document.querySelector('#meru-nav');
                const errors = [];
                if (document.documentElement.scrollWidth > innerWidth + 1) errors.push('width=' + document.documentElement.scrollWidth);
                if (nav && nav.getBoundingClientRect().top !== 0) errors.push('displaced header');
                if (side && side.getClientRects().length && side.getBoundingClientRect().top < nav.getBoundingClientRect().bottom) errors.push('overlap');
                if (document.querySelectorAll('#meru-nav').length > 1) errors.push('duplicate nav');
                return errors;
              });
              if (result.length) problems.push([path, width, ...result]);
            }
          } catch (error) {
            problems.push([path, error.message.slice(0, 140)]);
          }
        }
      }
      await Promise.all([worker(), worker(), worker()]);
      counts.push(paths.size);
      await ctx.close();
    }
    console.log('Guest and signed paths', counts, 'issues', problems.length);
    for (const problem of problems) console.log(...problem);
    assert.equal(problems.length, 0);
  } finally {
    await browser.close();
  }
})();
