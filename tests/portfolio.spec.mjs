import { expect, test } from '@playwright/test';
import { youtubeWatchUrl } from '../src/media.mjs';

const routes = [
  ['./', '立足土木，'],
  ['./projects/robotic-arm/', '五軸機械手臂控制系統'],
  ['./projects/solar-demo/', '太陽能光電轉換教學展示模組'],
  ['./about-site/', '關於本站']
];

function collectFailures(page) {
  const failures = [];
  page.on('pageerror', () => failures.push('頁面 JavaScript 例外'));
  page.on('console', (message) => {
    if (message.type() === 'error') failures.push('瀏覽器主控台錯誤');
  });
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push('資源 HTTP ' + response.status());
  });
  page.on('requestfailed', (request) => {
    if (request.failure()?.errorText !== 'net::ERR_ABORTED') failures.push('資源請求失敗');
  });
  page.on('request', (request) => {
    if (!request.isNavigationRequest() && new URL(request.url()).origin !== new URL(page.url()).origin) {
      failures.push('偵測到外部資源請求');
    }
  });
  return failures;
}

for (const [route, heading] of routes) {
  test('@smoke ' + route + ' 能載入、顯示標題與素材', async ({ page }) => {
    const failures = collectFailures(page);
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(heading);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,nofollow');
    expect(await page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor)).toBe('rgb(248, 249, 251)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));

    for (const image of await page.locator('img[src]').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveAttribute('alt', /\S/);
      await expect.poll(() => image.evaluate((element) => element.complete && element.naturalWidth > 0)).toBe(true);
    }

    expect(failures).toEqual([]);
  });
}

test('@smoke 專案卡片支援鍵盤，詳頁可返回作品區', async ({ page }) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '跳至主要內容' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const cards = page.locator('.project-card');
  await expect(cards).toHaveCount(2);
  for (const index of [0, 1]) {
    await cards.nth(index).focus();
    await expect(cards.nth(index)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/projects\/(?:robotic-arm|solar-demo)\/$/);
    await page.getByRole('link', { name: '返回首頁・精選作品' }).click();
    await expect(page).toHaveURL(/#projects$/);
  }

  await page.getByRole('navigation').getByRole('link', { name: '關於本站' }).click();
  await expect(page).toHaveURL(/\/about-site\/$/);
  await page.getByRole('main').getByRole('link', { name: '返回首頁' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('立足土木');
});

test('@smoke 首頁的兩張作品封面可解碼', async ({ page }) => {
  await page.goto('./#projects');
  const covers = page.locator('.project-card .project-art img');
  await expect(covers).toHaveCount(2);
  for (const cover of await covers.all()) {
    await cover.scrollIntoViewIfNeeded();
    await expect.poll(() => cover.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
  }
});

for (const slug of ['robotic-arm', 'solar-demo']) {
  test('@smoke ' + slug + ' 相簿可用鍵盤放大並返回原圖', async ({ page }) => {
    await page.goto('./projects/' + slug + '/');
    const photos = page.getByRole('link', { name: /^放大瀏覽/ });
    expect(await photos.count()).toBeGreaterThan(0);
    const viewer = page.getByRole('dialog');
    for (const link of await photos.all()) {
      const thumb = link.locator('img');
      const alt = await thumb.getAttribute('alt');
      await link.focus();
      await page.keyboard.press('Enter');
      await expect(viewer).toBeVisible();
      await expect(viewer.getByRole('button', { name: '關閉' })).toBeFocused();
      const photo = viewer.getByRole('img', { name: alt, exact: true });
      await expect.poll(() => photo.evaluate((image) => image.naturalWidth)).toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(viewer).toBeHidden();
      await expect(link).toBeFocused();
    }
  });
}

test('@smoke 操作影片有獨立區塊，點擊後才開啟', async ({ page, request, baseURL }) => {
  const mediaRequests = [];
  page.on('request', (entry) => {
    if (entry.resourceType() === 'media' || /(?:youtube\.com|youtu\.be)\//.test(entry.url())) mediaRequests.push(entry.url());
  });
  await page.goto('./projects/robotic-arm/');
  const section = page.locator('#demo-video');
  await expect(section.getByRole('heading', { name: '實機操作影片' })).toBeVisible();
  await expect(page.locator('video, iframe')).toHaveCount(0);
  expect(mediaRequests).toEqual([]);
  const link = section.getByRole('link');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  const source = new URL(await link.getAttribute('href'), page.url());
  if (source.origin !== new URL(page.url()).origin) {
    expect(source.href).toBe(youtubeWatchUrl(source.href));
    await expect(link).toHaveAccessibleName('在 YouTube 觀看（在新分頁開啟）');
    return;
  }

  expect(source.pathname).toMatch(/\.mp4$/);
  const bytes = await request.get(source.href, { headers: { Range: 'bytes=0-31' } });
  expect(bytes.headers()['content-type']).toContain('video/mp4');
  if (new URL(baseURL).hostname === '127.0.0.1') {
    expect(bytes.status()).toBe(206);
    expect(bytes.headers()['content-range']).toMatch(/^bytes 0-31\//);
  } else {
    expect(bytes.ok()).toBe(true);
  }

  const opened = page.context().waitForEvent('page');
  await link.click();
  const player = await opened;
  await expect(player).toHaveURL(source.href);
  const video = player.locator('video');
  await expect.poll(() => video.evaluate((media) => media.readyState)).toBeGreaterThan(0);
  expect(await video.evaluate((media) => media.controls && media.duration > 2)).toBe(true);
  await player.close();
});

test('@smoke YouTube 分享網址正規化為觀看連結', () => {
  const canonical = 'https://www.youtube.com/watch?v=example1234';
  expect(youtubeWatchUrl('https://youtu.be/example1234?si=example')).toBe(canonical);
  expect(youtubeWatchUrl(canonical)).toBe(canonical);
  expect(() => youtubeWatchUrl('https://www.youtube.com.example.invalid/watch?v=example1234')).toThrow();
});

test('@smoke 不存在的路徑回傳 404', async ({ request }) => {
  const response = await request.get('./page-not-found-smoke-test/');
  expect(response.status()).toBe(404);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(width + 'px 四頁版面無溢出，主要內容可見', async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [route, heading] of routes) {
      await page.goto(route);
      await expect(page.getByRole('heading', { name: new RegExp(heading) })).toBeVisible();
      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(pageWidth, route).toBeLessThanOrEqual(width);
      const overflowing = await page.locator('main *:not(svg, svg *)').evaluateAll((elements) => elements
        .filter((element) => {
          const { left, right, width } = element.getBoundingClientRect();
          return width > 0 && (left < -1 || right > innerWidth + 1);
        })
        .map((element) => element.tagName + '.' + element.className));
      expect(overflowing, route).toEqual([]);
    }
  });
}

test.describe('觸控', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('手機可點選兩個專案卡片', async ({ page }) => {
    for (const slug of ['robotic-arm', 'solar-demo']) {
      await page.goto('./');
      await page.locator('.project-card[href="./projects/' + slug + '/"]').tap();
      await expect(page).toHaveURL(new RegExp('/' + slug + '/$'));
    }
  });
  test('手機可點按照片並關閉放大視窗', async ({ page }) => {
    await page.goto('./projects/robotic-arm/');
    await page.getByRole('link', { name: /^放大瀏覽/ }).first().tap();
    const viewer = page.getByRole('dialog');
    await expect(viewer).toBeVisible();
    await viewer.getByRole('button', { name: '關閉' }).tap();
    await expect(viewer).toBeHidden();
  });
});
