import { expect, test } from "@playwright/test";

test("an example creates an independent editable draft in the selected language", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/builder/");
  await expect(page).toHaveURL(/\/builder\/\?draft=original$/);
  const name = page.getByPlaceholder("ชื่อจริง");
  await name.fill("ฉบับเดิม");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("resumate.v1") ?? "{}").firstName))
    .toBe("ฉบับเดิม");
  const original = page.url();

  await page.goto("/#examples");
  await page.getByRole("link", { name: /สมัครฝึกงาน/ }).click();
  await expect(page).toHaveURL(/\/examples\/internship\/$/);
  await page.getByRole("radio", { name: "English" }).check();
  await page.getByRole("button", { name: "ใช้ตัวอย่างนี้สร้างเรซูเม่" }).click();
  await expect(page).toHaveURL(/\/builder\/\?draft=[a-z0-9-]+$/);
  const copy = page.url();
  expect(copy).not.toBe(original);
  await expect(name).toHaveValue("Narin");
  await expect(page.getByPlaceholder("เช่น Product Designer")).toHaveValue("Data Analyst Intern");
  await name.fill("Edited");
  await expect(page.locator(".save-status")).toHaveText("บันทึกแล้ว");
  await page.reload();
  await expect(name).toHaveValue("Edited");
  await expect(page).toHaveURL(copy);
  await page.goto(original);
  await expect(name).toHaveValue("ฉบับเดิม");

  await page.goto("/examples/fresh-graduate/");
  await page.getByRole("button", { name: "ใช้ตัวอย่างนี้สร้างเรซูเม่" }).click();
  await expect(name).toHaveValue("แพรวา");
  await expect(page.locator(".save-status")).toHaveText("บันทึกแล้ว");
  await page.getByRole("button", { name: "เรซูเม่ของฉัน" }).click();
  await expect(page.getByRole("dialog").getByRole("button", { name: /^เปิด / })).toHaveCount(3);
});
