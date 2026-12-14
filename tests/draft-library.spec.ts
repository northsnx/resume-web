import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const library = (page: Page) => button(page, "เรซูเม่ของฉัน").click();
const roleField = (page: Page) => page.getByPlaceholder("เช่น Product Designer");

async function create(page: Page, title: string, copy = false) {
  await library(page);
  await button(page, copy ? "ทำสำเนาฉบับนี้" : "สร้างฉบับใหม่").click();
  await page.getByRole("textbox", { name: "ชื่อเรซูเม่" }).fill(title);
  await button(page, copy ? "สร้างสำเนา" : "สร้างเรซูเม่").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".doc-name")).toHaveText(title);
}

test("existing resume, independent copies, per-tab selection and the home library", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("resumate.v1", JSON.stringify({
    title: "Designer", firstName: "พิมพ์", role: "Product Designer", email: "pim@example.com",
    template: "Classic", accent: "#266957", headingLang: "th", photo: "/profile.jpg",
    links: [{ id: "portfolio", label: "Portfolio", url: "https://example.org/work" }],
  })));
  await page.reload();
  await page.getByRole("link", { name: "เรซูเม่ของฉัน", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "เรซูเม่ของฉัน" })).toBeVisible();
  await button(page, "เปิด Designer").click();
  const originalUrl = page.url();
  await create(page, "Researcher", true);
  const copyUrl = page.url();
  expect(copyUrl).not.toBe(originalUrl);
  await expect(roleField(page)).toHaveValue("Product Designer");
  await expect(page.getByPlaceholder("https://…")).toHaveValue("https://example.org/work");
  await expect(page.locator(".sheet image").first()).toHaveAttribute("href", "/profile.jpg");
  await roleField(page).fill("UX Researcher");
  const original = await context.newPage();
  await original.goto(originalUrl);
  await expect(roleField(original)).toHaveValue("Product Designer");
  await original.getByPlaceholder("นามสกุล").fill("Original only");
  await expect(original.locator(".save-status")).toHaveText("บันทึกแล้ว");
  await page.reload();
  await expect(roleField(page)).toHaveValue("UX Researcher");
  await expect(page.getByPlaceholder("นามสกุล")).toHaveValue("");
  await expect(page.locator(".draft-notice")).toHaveCount(0);
  const download = page.waitForEvent("download");
  await button(page, "ดาวน์โหลด PDF").click();
  expect((await download).suggestedFilename()).toBe("Researcher.pdf");

  await page.getByRole("link", { name: /หน้าแรก/ }).click();
  await page.getByRole("link", { name: "เรซูเม่ของฉัน", exact: true }).click();
  await button(page, "เปิด Designer").click();
  await expect(roleField(page)).toHaveValue("Product Designer");
  await page.getByRole("link", { name: /หน้าแรก/ }).click();
  await expect(page.locator(".gallery-head")).toContainText("ใช้เทมเพลตกับ “Designer”");
  await page.getByRole("link", { name: "ใช้เทมเพลต Minimal" }).click();
  await expect(page.locator(".doc-name")).toHaveText("Designer");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("resumate.v1")!).template)).toBe("Minimal");
  await page.goto(copyUrl);
  await button(page, "เทมเพลต").click();
  await expect(page.locator(".template-grid button[aria-pressed=true]")).toContainText("Classic");
  await original.close();
});

test("new, rename and confirmed deletion on a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 });
  await page.goto("/builder/");
  await page.getByPlaceholder("ชื่อจริง").fill("Keep original");
  await create(page, "วิศวกร");
  await expect(page.getByPlaceholder("ชื่อจริง")).toHaveValue("");
  await page.locator(".doc-name").click();
  await page.getByRole("textbox", { name: "ชื่อเอกสาร" }).fill("วิศวกรซอฟต์แวร์");
  await page.getByRole("textbox", { name: "ชื่อเอกสาร" }).press("Enter");
  await library(page);
  await expect(button(page, "เปิด วิศวกรซอฟต์แวร์")).toBeInViewport({ ratio: 1 });
  await button(page, "ลบ วิศวกรซอฟต์แวร์").click();
  await button(page, "ยกเลิก").click();
  await button(page, "ลบ วิศวกรซอฟต์แวร์").click();
  await button(page, "ยืนยันลบฉบับนี้").click();
  await expect(page.getByPlaceholder("ชื่อจริง")).toHaveValue("Keep original");
  await library(page);
  await expect(button(page, "เปิด วิศวกรซอฟต์แวร์")).toHaveCount(0);
});

test("a stale tab can save its local changes as a separate copy", async ({ page, context }) => {
  await page.goto("/builder/");
  await create(page, "Analyst");
  const other = await context.newPage();
  await other.goto(page.url());
  await expect(other.locator(".doc-name")).toHaveText("Analyst");
  await roleField(page).fill("Senior analyst");
  await expect(other.locator(".draft-notice")).toContainText("อีกแท็บ");
  await roleField(other).fill("Junior analyst");
  await create(other, "Junior", true);
  await other.reload();
  await expect(roleField(other)).toHaveValue("Junior analyst");
  await page.reload();
  await expect(roleField(page)).toHaveValue("Senior analyst");
});

test("a failed copy keeps the original open and can be retried", async ({ page }) => {
  await page.goto("/builder/");
  await roleField(page).fill("Designer");
  await library(page);
  await button(page, "ทำสำเนาฉบับนี้").click();
  await page.getByLabel("ชื่อเรซูเม่", { exact: true }).fill("Second role");
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key.startsWith("mademeresume.draft.")) {
        Storage.prototype.setItem = setItem;
        throw new DOMException("Full", "QuotaExceededError");
      }
      setItem.call(this, key, value);
    };
  });
  const originalUrl = page.url();
  await button(page, "สร้างสำเนา").click();
  await expect(page.getByRole("dialog").getByRole("alert")).toContainText("พื้นที่จัดเก็บ");
  await expect(page).toHaveURL(originalUrl);
  await button(page, "สร้างสำเนา").click();
  await expect(page.locator(".doc-name")).toHaveText("Second role");
  await expect(roleField(page)).toHaveValue("Designer");
});
