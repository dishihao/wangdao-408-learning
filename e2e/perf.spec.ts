import { test, expect } from "@playwright/test";
test("本地新上下文首屏测量", async ({ browser, baseURL }) => {
  const samples: number[] = [];
  for (let i = 0; i < 5; i++) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
    });
    await page.goto(baseURL!);
    await expect(page.locator(".hero a")).toBeVisible();
    samples.push(await page.evaluate(() => Math.round(performance.now())));
    await page.close();
  }
  console.log(
    "本地首屏可见检查耗时（含测试框架等待，毫秒）",
    samples,
    "中位数",
    samples.slice().sort((a, b) => a - b)[2],
  );
});
