import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

const key = "resumate.v1";
const pdfButton = (p: Page) => p.getByRole("button", { name: "ดาวน์โหลด PDF", exact: true });
const draftAlert = (p: Page) => p.locator(".draft-notice").getByRole("alert");
const savedDraft = (p: Page) => p.evaluate(k => JSON.parse(localStorage.getItem(k) ?? "null"), key);

for (const fallback of [false, true]) {
  test(`two editors cannot overwrite a newer draft (IndexedDB fallback: ${fallback})`, async ({ page, context }) => {
    if (fallback) await context.addInitScript(() => Object.defineProperty(navigator, "locks", { value: undefined }));
    await page.goto("/builder/");
    await page.getByLabel("ชื่อ", { exact: true }).fill("First");
    await expect.poll(() => savedDraft(page)).toMatchObject({ firstName: "First" });

    const other = await context.newPage();
    // Also cover a tab which did not receive the storage event before editing.
    if (fallback) await other.addInitScript(() => {
      window.addEventListener("storage", e => e.stopImmediatePropagation());
    });
    await other.goto("/builder/");
    await expect(other.getByPlaceholder("ชื่อจริง")).toHaveValue("First");
    await page.getByPlaceholder("ชื่อจริง").fill("Latest");
    await expect.poll(() => savedDraft(page)).toMatchObject({ firstName: "Latest" });
    if (!fallback) await expect(draftAlert(other)).toContainText("อีกแท็บ");
    await other.getByPlaceholder("นามสกุล").fill("Local");
    await expect(draftAlert(other)).toContainText("อีกแท็บ");
    await expect(other.getByPlaceholder("นามสกุล")).toHaveValue("Local");
    expect(await savedDraft(other)).toMatchObject({ firstName: "Latest", lastName: "" });

    await other.getByRole("button", { name: "เปิดฉบับล่าสุด" }).click();
    await expect(other.getByPlaceholder("ชื่อจริง")).toHaveValue("Latest");
    await expect(draftAlert(other)).toHaveCount(0);
    await other.getByPlaceholder("นามสกุล").fill("Merged");
    await expect.poll(() => savedDraft(other)).toMatchObject({ firstName: "Latest", lastName: "Merged" });
    await page.reload();
    await expect(page.getByPlaceholder("นามสกุล")).toHaveValue("Merged");
  });
}

test("simultaneous edits to a new draft preserve the losing edit in its tab", async ({ page, context }) => {
  const other = await context.newPage();
  await Promise.all([page.goto("/builder/"), other.goto("/builder/")]);
  for (const tab of [page, other]) await expect(tab.locator(".save-status")).toHaveText("บันทึกแล้ว");
  // Hold the write lock until both tabs have queued a change based on the same empty draft.
  await page.evaluate(key => new Promise<void>(ready => {
    void navigator.locks.request(key, () => new Promise<void>(unlock => {
      window.addEventListener("test-release-lock", () => unlock(), { once: true });
      ready();
    }));
  }), key);
  await Promise.all([page.getByPlaceholder("ชื่อจริง").fill("One"), other.getByPlaceholder("ชื่อจริง").fill("Two")]);
  expect(await savedDraft(page)).toBeNull();
  await page.evaluate(() => window.dispatchEvent(new Event("test-release-lock")));
  await expect.poll(async () => (await savedDraft(page))?.firstName).toMatch(/^(One|Two)$/);
  const [winner, loser] = (await savedDraft(page)).firstName === "One" ? [page, other] : [other, page];
  await expect(draftAlert(loser)).toContainText("อีกแท็บ");
  await expect(draftAlert(winner)).toHaveCount(0);
  await expect(page.getByPlaceholder("ชื่อจริง")).toHaveValue("One");
  await expect(other.getByPlaceholder("ชื่อจริง")).toHaveValue("Two");
});

test("mobile save warning stays visible, preserves input and supports retry", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/builder/");
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === "resumate.v1") {
        Storage.prototype.setItem = setItem;
        throw new DOMException("Storage full", "QuotaExceededError");
      }
      setItem.call(this, key, value);
    };
  });
  await page.getByPlaceholder("ชื่อจริง").fill("Unsaved");
  const alert = draftAlert(page);
  await expect(alert).toContainText("ข้อมูลที่แก้อาจหายเมื่อปิดแท็บ");
  await expect(alert).toBeInViewport({ ratio: 1 });
  await expect(page.getByPlaceholder("ชื่อจริง")).toHaveValue("Unsaved");
  await page.getByRole("button", { name: "ลองอีกครั้ง" }).click();
  await expect(alert).toHaveCount(0);
  await page.reload();
  await expect(page.getByPlaceholder("ชื่อจริง")).toHaveValue("Unsaved");
});

test("preflight can focus the first issue, export anyway or export directly with valid contacts", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/builder/");
  await expect(pdfButton(page)).toBeDisabled();
  await page.getByPlaceholder("เช่น Product Designer").fill("Designer");
  await page.getByRole("button", { name: "ข้อมูลส่วนตัว", exact: true }).click();
  await page.getByRole("button", { name: "ดูตัวอย่าง", exact: true }).click();
  await pdfButton(page).click();
  const dialog = page.getByRole("dialog", { name: "ตรวจข้อมูลก่อนดาวน์โหลด" });
  await expect(dialog).toContainText("ยังไม่ได้กรอกชื่อ");
  await expect(dialog).toContainText("ยังไม่มีช่องทางติดต่อ");
  await dialog.getByRole("button", { name: "กลับไปแก้ไข" }).click();
  await expect(page.getByPlaceholder("ชื่อจริง")).toBeFocused();
  await page.getByPlaceholder("ชื่อจริง").fill("พิมพ์");
  await page.getByPlaceholder("name@example.com").fill("wrong@");
  await pdfButton(page).click();
  await expect(dialog).toContainText("รูปแบบอีเมลไม่ถูกต้อง");
  const override = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "ดาวน์โหลดต่อ" }).click();
  expect(await (await override).failure()).toBeNull();

  await page.getByPlaceholder("name@example.com").fill("");
  await page.getByRole("button", { name: "เพิ่มลิงก์" }).click();
  await page.getByPlaceholder("https://…").fill("https://example.org/profile");
  const direct = page.waitForEvent("download");
  await pdfButton(page).click();
  expect(await (await direct).failure()).toBeNull();
  await expect(dialog).toHaveCount(0);
});

test("Auto numbers an older draft only while it spans multiple pages", async ({ page }, info) => {
  await page.goto("/");
  await page.evaluate(k => localStorage.setItem(k, JSON.stringify({
    firstName: "Sam", email: "sam@example.com", template: "Frame",
  })), key);
  await page.goto("/builder/");
  const papers = page.locator(".sheets .paper");
  const summary = page.locator('textarea[name="summary"]');
  await expect(papers).toContainText("sam@example.com");
  await expect(papers).not.toContainText("Page ");
  await summary.fill("Design\n".repeat(42));
  await expect(papers).toHaveText([/Page 1 of 2$/, /Page 2 of 2$/]);
  const footer = papers.first().getByText("Page 1 of 2");
  const bounds = await footer.evaluate(node => {
    const box = (node as SVGTextElement).getBBox();
    return { right: box.x + box.width, top: box.y, bottom: box.y + box.height };
  });
  // SVG ink bounds can differ slightly from the measured text advance.
  expect(Math.abs(bounds.right - 741)).toBeLessThan(2);
  expect(bounds.top).toBeGreaterThan(1075);
  expect(bounds.bottom).toBeLessThan(1099);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "ดูตัวอย่าง", exact: true }).click();
  await expect(footer).toBeVisible();
  const download = page.waitForEvent("download");
  await pdfButton(page).click();
  const path = info.outputPath("numbered.pdf");
  await (await download).saveAs(path);
  expect((await readFile(path)).toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(2);
  await page.getByRole("button", { name: "กลับไปแก้ไข" }).click();
  await summary.fill("Design");
  await expect(papers).toHaveCount(1);
  await expect(papers).not.toContainText("Page ");
});

test("page number settings follow the heading language, persist and reset", async ({ page }) => {
  await page.goto("/builder/");
  await page.getByPlaceholder("ชื่อจริง").fill("Sam");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const papers = page.locator(".sheets .paper");
  await button("ปรับแต่ง").click();
  await expect(button("Auto")).toHaveAttribute("aria-pressed", "true");
  await expect(button("ขวาล่าง")).toHaveAttribute("aria-pressed", "true");
  await button("แสดงเสมอ").click();
  await button("ซ้ายล่าง").click();
  await expect(papers.getByText("Page 1 of 1")).toHaveAttribute("x", "53");
  await button("ไทย").click();
  await expect(papers).toContainText("หน้า 1 จาก 1");
  await expect.poll(() => savedDraft(page)).toMatchObject({ pageNumbers: "always", pageNumberPosition: "left", headingLang: "th" });
  await page.reload();
  await expect(papers).toContainText("หน้า 1 จาก 1");
  await page.locator('textarea[name="summary"]').fill("Design\n".repeat(42));
  await expect(papers).toHaveText([/หน้า 1 จาก 2$/, /หน้า 2 จาก 2$/]);
  await button("ปรับแต่ง").click();
  await button("ซ่อน").click();
  await expect(papers).toHaveCount(2);
  await expect(papers.filter({ hasText: /หน้า \d+ จาก/ })).toHaveCount(0);
  await button("คืนค่าการออกแบบ").click();
  await expect(button("Auto")).toHaveAttribute("aria-pressed", "true");
  await expect(button("ขวาล่าง")).toHaveAttribute("aria-pressed", "true");
  await expect(papers).toHaveText([/Page 1 of 2$/, /Page 2 of 2$/]);
});

for (const lang of ["en", "th"]) {
  test(`Classic ${lang} sample fits on one A4 page in the preview and downloaded PDF`, async ({ page }, info) => {
    await page.goto("/builder/?template=Classic&lang=" + lang);
    await page.getByRole("button", { name: "ใช้ข้อมูลตัวอย่าง", exact: true }).click();
    await page.getByRole("dialog").getByRole("button", { name: "ใช้ข้อมูลตัวอย่าง" }).click();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const sheets = page.locator(".sheets .sheet");
    await expect(sheets).toHaveCount(1);
    await expect(sheets.first()).toContainText(lang === "en" ? "LANGUAGES" : "ระดับใช้งานได้ดี");
    const download = page.waitForEvent("download");
    await pdfButton(page).click();
    const path = info.outputPath("classic-" + lang + ".pdf");
    await (await download).saveAs(path);
    const pdf = (await readFile(path)).toString("latin1");
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
    expect(pdf).toMatch(/\/MediaBox\s*\[0 0 595\.28 841\.89\]/);
  });
}
