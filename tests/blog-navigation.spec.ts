import { expect, test } from "@playwright/test";

test("the homepage leads to the full archive and a post beyond its previews", async ({ page }) => {
  await page.goto("/#blog");
  const blog = page.getByRole("region", { name: "บล็อกเขียนเรซูเม่" });
  const previews = blog.getByRole("link").filter({ has: page.locator("h3") });
  await expect(previews).toHaveCount(3);
  const previewUrls = await previews.evaluateAll(links => links.map(link => link.getAttribute("href")));
  await blog.getByRole("link", { name: "ดูบทความทั้งหมด" }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  const links = page.getByRole("list", { name: "รายการบทความ" }).getByRole("link");
  await expect(links.first()).toBeVisible();
  const urls = await links.evaluateAll(links => links.map(link => link.getAttribute("href")));
  expect(urls.length).toBeGreaterThan(previewUrls.length);
  expect(new Set(urls).size).toBe(urls.length);
  for (const url of previewUrls) expect(urls).toContain(url);
  const other = links.nth(urls.findIndex(url => !previewUrls.includes(url)));
  const headline = await other.getByRole("heading").innerText();
  await other.click();
  await expect(page.getByRole("heading", { name: headline, level: 1 })).toBeVisible();
  await expect(page.locator(".article-text:visible section")).toHaveCount(3);
  await page.getByRole("link", { name: "กลับไปที่บล็อก" }).click();
  await expect(page.getByRole("heading", { name: "บล็อกเรซูเม่ทั้งหมด", level: 1 })).toBeVisible();
});

for (const width of [390, 1366]) {
  test(`section buttons scroll without changing the address at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?source=menu#blog");
    const cleanUrl = new URL("/?source=menu", page.url()).href;
    await expect(page).toHaveURL(cleanUrl);
    await expect(page.locator("#blog-heading")).toBeInViewport();
    const entries = await page.evaluate(() => history.length);
    const ids = ["templates", "how-it-works", "faq", "blog"];
    for (const id of ids) {
      if (width === 390) await page.getByRole("button", { name: "เปิดเมนู" }).click();
      await page.getByRole("navigation", { name: "เมนูหลัก" }).locator(`button[aria-controls="${id}"]`).click();
      await expect(page.locator(`#${id}`)).toBeFocused();
      await expect(page.locator(`#${id} h2`).first()).toBeInViewport();
      await expect(page).toHaveURL(cleanUrl);
      if (width === 390) await expect(page.getByRole("button", { name: "เปิดเมนู" })).toHaveAttribute("aria-expanded", "false");
    }
    expect(await page.evaluate(() => history.length)).toBe(entries);
    await page.reload();
    await expect(page).toHaveURL(cleanUrl);
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await page.getByRole("button", { name: "ดูเทมเพลต", exact: true }).click();
    await expect(page.locator("#templates")).toBeFocused();
    await page.getByRole("navigation", { name: "เมนูท้ายหน้า" }).getByRole("button", { name: "บล็อก" }).click();
    await expect(page.locator("#blog-heading")).toBeInViewport();
    await expect(page).toHaveURL(cleanUrl);
  });
}

test("the right column stays in place as the article scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.goto("/blog/first-resume-class-project/");
  await page.evaluate(() => document.fonts.ready);
  const sidebar = page.getByRole("complementary");
  const article = page.getByRole("article");
  const start = await sidebar.boundingBox();
  const story = await article.boundingBox();
  expect(start!.x).toBeGreaterThan(story!.x + story!.width);

  for (const distance of [250, 550]) {
    await page.evaluate(y => window.scrollTo({ top: y, behavior: "instant" }), distance);
    await expect.poll(async () => Math.round((await sidebar.boundingBox())!.y)).toBe(Math.round(start!.y));
    expect(Math.round((await article.boundingBox())!.y)).toBe(Math.round(story!.y) - distance);
  }
  await sidebar.getByRole("link", { name: /โปรเจกต์เดียว/ }).click();
  await expect(page).toHaveURL(/\/blog\/one-project-two-roles\/$/);
});

test("mobile shows the sidebar after the complete article", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/blog/first-resume-class-project/");
  const sidebar = page.getByRole("complementary");
  const story = await page.getByRole("article").boundingBox();
  expect((await sidebar.boundingBox())!.y).toBeGreaterThanOrEqual(story!.y + story!.height);
  await sidebar.getByRole("link", { name: "ดูบทความทั้งหมด" }).click();
  await expect(page).toHaveURL(new URL("/blog/", page.url()).href);
  await expect(page.getByRole("heading", { name: "บล็อกเรซูเม่ทั้งหมด", level: 1 })).toBeVisible();
});

for (const width of [390, 1366]) {
  test(`blog previews open the article directly at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#blog");
    const homeUrl = new URL("/", page.url()).href;
    await expect(page).toHaveURL(homeUrl);

    const blog = page.getByRole("region", { name: "บล็อกเขียนเรซูเม่" });
    const links = blog.getByRole("link").filter({ has: page.locator("h3") });
    const targets = ["img", "h3", ".story-read"];
    await expect(links).toHaveCount(targets.length);
    for (const [index, target] of targets.entries()) {
      const preview = links.nth(index);
      const headline = await preview.getByRole("heading").innerText();
      const path = await preview.getAttribute("href");
      expect(path).toMatch(/^\/blog\/[a-z-]+\/$/);
      await preview.locator(target).click();
      await expect(page).toHaveURL(new URL(path!, page.url()).href);
      await expect(page.getByRole("heading", { name: headline, level: 1 })).toBeVisible();
      await expect(page.locator(".article-text:visible")).toBeVisible();

      await page.goBack();
      await expect(page).toHaveURL(homeUrl);
      await expect(preview.locator(target)).toBeInViewport();
    }
  });
}
