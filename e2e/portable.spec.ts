import { test, expect } from "@playwright/test";
import { pathToFileURL } from "node:url";
test("单文件断网自学", async ({ context, page }) => {
  await context.setOffline(true);
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto(pathToFileURL(process.cwd() + "/408-Study.html").href);
  await page.locator(".hero a").click();
  await expect(page.locator("article")).toBeVisible();
  await page.locator("textarea").fill("复习点");
  await page.getByText("标记读完").click();
  await page.reload();
  await expect(page.locator("textarea")).toHaveValue("复习点");
  await page.locator("article a.primary").click();
  await expect(page.getByText(/开始练习/)).toBeVisible();
});
