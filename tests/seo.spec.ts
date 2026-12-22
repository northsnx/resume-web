import { expect, test } from "@playwright/test";
import { posts } from "../app/blog/posts";
import { examples } from "../app/examples/examples";
import { siteUrl } from "../app/seo";

test.use({ javaScriptEnabled: false });

test("robots and the sitemap point to all public pages on the canonical domain", async ({ page, request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${new URL("/sitemap.xml", siteUrl).href}`);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const locations = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    return Array.from(doc.querySelectorAll("url > loc"), loc => loc.textContent);
  }, await sitemap.text());
  const paths = ["/", "/blog/", ...posts.map(post => `/blog/${post.slug}/`),
    ...examples.map(sample => `/examples/${sample.slug}/`)];
  expect(locations.sort()).toEqual(paths.map(path => new URL(path, siteUrl).href).sort());

  await page.goto("/builder/?lang=th");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("each bilingual example is linked and readable without JavaScript", async ({ page }) => {
  await page.goto("/");
  const links = page.locator("#examples a");
  await expect(links).toHaveCount(6);
  const paths = await links.evaluateAll(items => items.map(link => link.getAttribute("href")));
  for (const sample of examples) {
    const path = `/examples/${sample.slug}/`;
    expect(paths).toContain(path);
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new URL(path, siteUrl).href);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`ตัวอย่างเรซูเม่${sample.label}`);
    await expect(page.getByRole("article")).toContainText(sample.th.summary);
    await page.getByRole("radio", { name: "English" }).check();
    await expect(page.getByRole("article")).toContainText(sample.en.summary);
  }
});

test("a crawler can read the homepage and article metadata without JavaScript", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", siteUrl.href);
  const verification = page.locator('head meta[name="google-site-verification"]');
  const customTag = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  if (customTag) {
    await expect(verification).toHaveAttribute("content", customTag);
  } else if (siteUrl.origin === "https://resume-web-beryl.vercel.app") {
    await expect(verification).toHaveAttribute("content", /\S+/);
  } else {
    await expect(verification).toHaveCount(0);
  }
  const schema = page.locator('script[type="application/ld+json"]');
  expect(JSON.parse(await schema.innerText())).toMatchObject({ "@type": "WebSite", url: siteUrl.href });

  const post = posts[0];
  const path = `/blog/${post.slug}/`;
  await page.goto(`${path}?ref=share`);
  const canonical = new URL(path, siteUrl).href;
  const cover = new URL(post.cover, siteUrl).href;
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(post.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", cover);
  expect(JSON.parse(await schema.innerText())["@graph"]).toContainEqual(expect.objectContaining({
    "@type": "BlogPosting", headline: post.title, mainEntityOfPage: canonical, image: cover,
  }));
});
