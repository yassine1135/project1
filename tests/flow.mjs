import { chromium, expect } from "@playwright/test";
const b = await chromium.launch({ executablePath: process.env.CHROME });
try {
  const p = await b.newPage({ viewport: { width: 1420, height: 1020 } });
  p.on("pageerror", (e) => {
    throw e;
  });
  p.on("dialog", (d) => d.accept());
  await p.goto("http://127.0.0.1:5186/");
  await p.fill("[name=date]", "2025-01-01");
  await p.fill("#issued", "2025-01-02");
  await p.fill("#due", "2025-02-01");
  await p.click("#convert");
  await expect(p.locator("#message")).toHaveValue(/reste à régler/);
  await p.click("#quote");
  await p.fill("[name=client]", "Casa Design");
  await p.click("#convert");
  await expect(p.locator("#history button")).toHaveCount(1);
  await expect(p.locator("#client")).toHaveText("Maison Zellige");
  await p.click("#quote");
  await p.fill("[name=ref]", "DEV-0043");
  await p.fill('[aria-label="Prix HT"] >> nth=0', "1500");
  await p.fill(
    "#issued",
    await p.evaluate(() => new Date().toLocaleDateString("sv-SE")),
  );
  await p.click("#convert");
  await expect(p.locator("#history button")).toHaveCount(2);
  await p.click("#paid");
  await p.reload();
  await p.click("#ledger");
  await expect(p.locator("#message")).toHaveValue(/Merci/);
  await p.locator("#history button").last().click();
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => window.scrollTo(0,0));
  await p.screenshot({ path: "invoice.png" });
  await p.pdf({
    path: "test-results/invoice.pdf",
    preferCSSPageSize: true,
    printBackground: true,
  });
  await p.setViewportSize({ width: 360, height: 800 });
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
} finally {
  await b.close();
}
