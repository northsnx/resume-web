import { expect, test } from "@playwright/test";

test("mobile visitors can expand the template gallery, preview in Thai and use the selected design", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#templates");
  const gallery = page.locator("#templates");
  const cards = gallery.locator(".sample:visible");
  const toggle = gallery.getByRole("button", { name: /ดูทั้งหมด|แสดงน้อยลง/ });
  await expect(cards).toHaveCount(2);
  await gallery.getByRole("button", { name: "ภาษาไทย", exact: true }).click();
  await toggle.click();
  await expect(cards).toHaveCount(6);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await toggle.click();
  await expect(cards).toHaveCount(2);

  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(cards).toHaveCount(6);
  await expect(toggle).toBeHidden();
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(cards).toHaveCount(2);
  await toggle.click();
  await gallery.getByRole("button", { name: "ดูตัวอย่าง Frame" }).click();
  const dialog = page.getByRole("dialog", { name: "Frame" });
  await expect(dialog.locator(".paper").first()).toContainText("นอร์ทวินเซ็นต์");
  const apply = dialog.getByRole("link", { name: "ใช้เทมเพลตนี้" });
  await expect(apply).toHaveAttribute("href", "/builder/?template=Frame&lang=th");
  await apply.click();
  await expect(page).toHaveURL(/\/builder\//);
  await page.getByRole("button", { name: "เทมเพลต", exact: true }).click();
  await expect(page.locator(".template-grid button[aria-pressed=true]")).toContainText("Frame");
});
