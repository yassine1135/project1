import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ executablePath: process.env.CHROME });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  page.on("pageerror", (e) => {
    throw e;
  });
  await page.goto("http://localhost:5173/");
  await expect(page.locator("#summary")).toContainText("9 900,00 DH");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "preview.png" });
  await page.pdf({
    path: "test-results/example.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
  await page.fill("[name=discount]", "10");
  await page.reload();
  await expect(page.locator("#summary")).toContainText("8 910,00 DH");
  await page.click("#add");
  await expect(page.locator("tbody tr")).toHaveCount(4);
  await page.locator("#items button").last().click();
  await expect(page.locator("tbody tr")).toHaveCount(3);
  await page.setViewportSize({ width: 360, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
  page.on("dialog", (d) => d.accept());
  await page.click("#reset");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await expect(page.locator("#client")).toBeEmpty();
} finally {
  await browser.close();
}
