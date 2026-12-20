import { test, expect } from "@playwright/test";
import { courses, labs, lessons } from "../src/catalog";
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("./");
  await expect(page.locator(".hero")).toBeVisible();
});
test("导航，搜索，公式，收藏与备份", async ({ page }) => {
  const l = lessons.find((l) => l.formula)!;
  await page.locator("#search").fill(l.title);
  await page.locator(".hits a").filter({ hasText: l.title }).first().click();
  await expect(page.locator(".katex").first()).toBeVisible();
  await page.getByText("收藏", { exact: true }).click();
  await page.locator("textarea").fill("先理解，再计算");
  await page.getByText("标记读完").click();
  await page.getByLabel("切换主题").click();
  await page.reload();
  await expect(page.locator("textarea")).toHaveValue("先理解，再计算");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.goto("./#settings");
  const d = page.waitForEvent("download");
  await page.getByText("导出 JSON").click();
  const file = await (await d).path();
  await page.goto("./#lesson/" + l.id);
  await page.locator("textarea").fill("改动");
  await page.goto("./#settings");
  page.on("dialog", (dialog) => dialog.accept());
  await page.locator("[type=file]").setInputFiles(file);
  await expect(page.getByText("备份已恢复")).toBeVisible();
  await page.goto("./#notes");
  await expect(page.getByText("先理解，再计算")).toBeVisible();
});
test("实验回放与自定义输入", async ({ page }) => {
  for (const c of courses) {
    const x = c.labs.find((l) => l.run(l.initial).length > 1)!;
    await page.goto("./#lab/" + x.id);
    await page.getByLabel("实验参数").fill(x.random());
    await page.getByText("重置", { exact: true }).click();
    await page.getByText("下一步", { exact: true }).click();
    await expect(page.getByLabel("步骤", { exact: true })).toHaveValue("1");
    await page.getByText("上一步", { exact: true }).click();
    await page.getByText("播放", { exact: true }).click();
    await expect(page.getByLabel("步骤", { exact: true })).not.toHaveValue("0");
  }
});
test("错题保存与计时交卷", async ({ page }) => {
  const l = lessons.find((x) => x.quiz.length === 1)!;
  await page.goto("./#practice/" + l.id);
  await page.getByText(/开始练习/).click();
  const q = l.quiz.find((q) => q.stem && q.options.length)!;
  await page
    .locator(".pq-choices button")
    .nth(q.answer === 0 ? 1 : 0)
    .click();
  await page.getByText("提交答案").click();
  await page.goto("./#wrong");
  await page.reload();
  await expect(page.getByText("重做此题").first()).toBeVisible();
  await page.goto("./#exam");
  await page.getByText(/开始考试/).click();
  await page.locator(".pq-choices button").first().click();
  await page.reload();
  await expect(page.locator(".pq-choices button").first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.getByText("交卷", { exact: true }).click();
  await page.getByText("确认交卷", { exact: true }).click();
  await expect(page.getByText(/用时/).first()).toBeVisible();
});
test("离线刷新与懒加载", async ({ page, context }) => {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".hero")).toBeVisible();
  await page.locator(".hero a").click();
  await expect(page.locator("article")).toBeVisible();
  await page.goto("./#graph");
  await expect(page.locator(".graph")).toBeVisible();
});
for (const width of [360, 1280, 1440])
  test("布局 " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.screenshot({ path: "test-results/home" + width + ".png" });
    for (const hash of [
      "home",
      "courses",
      "graph",
      "practice",
      "exam",
      "stats",
      "labs",
      "settings",
      ...courses.map((c) => "lesson/" + c.lessons[0].id),
      ...labs.map((l) => "lab/" + l.id),
    ]) {
      await page.goto("./#" + hash);
      await page.waitForSelector(
        hash.startsWith("lab/")
          ? ".stage"
          : hash.startsWith("lesson/")
            ? "article"
            : ".wrap > :first-child",
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        hash,
      ).toBeLessThanOrEqual(width + 1);
    }
  });
test("综合草稿、异常备份和学习计划", async ({ page }) => {
  await page.goto("./#written");
  await page.getByLabel("解答 1", { exact: true }).fill("双指针");
  await page.reload();
  await expect(page.getByLabel("解答 1", { exact: true })).toHaveValue(
    "双指针",
  );
  await page.goto("./#settings");
  await page.locator("[type=file]").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":200}'),
  });
  await expect(page.getByText(/恢复失败/)).toBeVisible();
  await page.locator("[name=minutes]").fill("120");
  await page.getByText("保存计划").click();
  await page.goto("./#plan");
  await expect(page.getByText(/零基础 · 120 分钟/)).toBeVisible();
});
test("逐课和逐实验确认标题、渲染与主内容宽度", async ({ page }) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 360, height: 800 });
  for (const l of lessons) {
    await page.goto("./#lesson/" + l.id);
    await expect(page.locator("article h1")).toHaveText(l.title);
    if (l.kind === "case") {
      await page.getByText("展开例题解析", { exact: true }).click();
      await expect(page.locator("article details p")).toHaveText(l.solution[0]);
      await page.locator("#summary button").nth(l.quiz[0].answer).click();
      await expect(page.locator("#summary [role=status]")).toContainText(
        "答对了",
      );
    }
    if (l.kind !== "case" || labs.some((x) => x.lesson === l.id))
      await expect(page.locator("article .stage")).toBeVisible();
    await expect(page.locator(".katex-error")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      l.title,
    ).toBeLessThanOrEqual(361);
  }
  for (const x of labs) {
    await page.goto("./#lab/" + x.id);
    await expect(page.locator(".player h3")).toHaveText(x.title);
    await expect(page.locator(".stage")).toBeVisible();
    await page.getByLabel("步骤", { exact: true }).press("End");
    await expect(page.locator(".stage p")).toHaveText(
      x.run(x.initial).at(-1)!.text,
    );
  }
});
