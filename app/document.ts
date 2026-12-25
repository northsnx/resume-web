import { contentLists, entriesFor, hasEntry, headings, webUrl, type Entry, type PhotoShape, type Resume } from "./resume";

export const WIDTH = 794;
export const HEIGHT = 1123;
export type Weight = 400 | 600 | 700;
export type Face = "Inter" | "Thai";
export type Measure = (value: string, size: number, weight: Weight) => number;
export type Shape =
  | { kind: "text"; x: number; y: number; value: string; size: number; weight: Weight; color: string; spacing: number; face: Face; href?: string; width: number }
  | { kind: "line"; x: number; y: number; endX: number; endY: number; width: number; color: string }
  | { kind: "circle"; x: number; y: number; r: number; color: string }
  | { kind: "photo"; shape: PhotoShape; x: number; y: number; size: number }
  | { kind: "path"; d: string; color: string; x: number; y: number; scale: number; stroke: boolean };

const icons = {
  email: "M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4ZM2 6L12 13L22 6",
  phone: "M22 16.9V20A2 2 0 0 1 19.8 22A20 20 0 0 1 2 4.2A2 2 0 0 1 4 2H7A2 2 0 0 1 9 3.7L10 7L8 10A15 15 0 0 0 14 16L17 14L20.3 15A2 2 0 0 1 22 16.9Z",
  location: "M20 10C20 16 12 22 12 22S4 16 4 10A8 8 0 1 1 20 10ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10Z",
  website: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12ZM2 12H22M12 2C6 7 6 17 12 22C18 17 18 7 12 2Z",
};

const ink = "#18253D", body = "#39475E", muted = "#53637D", rule = "#D6DFEC";
const segmenter = new Intl.Segmenter("th", { granularity: "word" });
const graphemes = new Intl.Segmenter("th", { granularity: "grapheme" });
const thai = /[\u0E00-\u0E7F]/;
const runPattern = /[\u0E00-\u0E7F]+|[^\u0E00-\u0E7F]+/g;

export function browserMeasure(): Measure {
  const ctx = document.createElement("canvas").getContext("2d")!;
  return (value, size, weight) => {
    ctx.font = weight + " " + size + "px Inter, 'Noto Sans Thai', sans-serif";
    return ctx.measureText(value).width;
  };
}

export const estimatedWidth: Measure = (value, size, weight) =>
  Array.from(value).length * size * (weight === 400 ? 0.5 : 0.55);

function tint(hex: string, strength: number) {
  return "#" + [1, 3, 5].map(i => Math.round(255 + (parseInt(hex.slice(i, i + 2), 16) - 255)
    * strength).toString(16).padStart(2, "0")).join("");
}

// Both renderers consume these page coordinates, including the same line and page breaks.
export function layoutResume(data: Resume, measure: Measure): Shape[][] {
  const { accent, photo, scale, spacing } = data;
  const label = headings[data.headingLang];
  const modern = data.template === "Modern", classic = data.template === "Classic";
  const studio = data.template === "Studio", editorial = data.template === "Editorial", framed = data.template === "Frame";
  const margin = 53, right = WIDTH - margin, inner = right - margin;
  const bodyLeft = editorial ? margin + 154 : margin;
  const size = 16.7 * scale, lineHeight = size * 1.56;
  let y = 0;
  function newPage(): Shape[] {
    return framed ? [{ kind: "path", d: "M24 24H770V1099H24Z", color: accent, x: 0, y: 0, scale: 1, stroke: true }] : [];
  }
  let page = newPage();
  const pages = [page];
  let labelPage: Shape[] | undefined;
  let labelBottom = 0;

  function line(x: number, y: number, endX: number, endY: number, color: string, width = 1.4) {
    page.push({ kind: "line", x, y, endX, endY, color, width });
  }
  function circle(x: number, y: number, r: number, color: string) {
    page.push({ kind: "circle", x, y, r, color });
  }
  function text(value: string, x: number, baseline: number, fontSize = size, weight: Weight = 400,
    color = body, tracking = 0, href?: string) {
    for (const part of value.match(runPattern) ?? []) {
      const face = thai.test(part) ? "Thai" : "Inter";
      const width = measure(part, fontSize, weight) + tracking * part.length;
      page.push({ kind: "text", x, y: baseline, value: part, size: fontSize, weight,
        color, spacing: tracking, face, width, href });
      x += width;
    }
    return x;
  }
  function wrap(value: string, max: number, fontSize = size, weight: Weight = 400) {
    const lines: string[] = [];
    for (const paragraph of value.split("\n")) {
      let row = "";
      for (const { segment } of segmenter.segment(paragraph.trim())) {
        if (measure(row + segment, fontSize, weight) <= max) { row += segment; continue; }
        if (row.trim()) lines.push(row.trimEnd());
        row = segment.trimStart();
        if (measure(row, fontSize, weight) <= max) continue;
        row = "";
        for (const piece of graphemes.segment(segment)) {
          if (measure(row + piece.segment, fontSize, weight) > max) {
            lines.push(row);
            row = "";
          }
          row += piece.segment;
        }
      }
      lines.push(row.trimEnd());
    }
    return lines;
  }
  function ensure(space: number) {
    if (y + space <= HEIGHT - 48) return false;
    page = newPage();
    pages.push(page);
    y = 54;
    return true;
  }

  if (modern) {
    for (const [d, color] of [
      ["M621 0H794V167Z", tint(accent, 0.14)],
      ["M664 0H794V127Z", tint(accent, 0.48)],
      ["M706 0H794V87Z", accent],
    ]) page.push({ kind: "path", d, x: 0, y: 0, scale: 1, stroke: false, color });
  }
  if (data.template === "Minimal") line(0, 5, WIDTH, 5, accent, 10);
  const portrait = classic || studio || editorial ? 108 : 136;
  const portraitX = classic ? (WIDTH - portrait) / 2 : studio ? right - portrait : margin;
  const nameX = photo && !classic && !studio ? margin + portrait + 30 : margin;
  const nameRight = studio && photo ? portraitX - 30 : right;
  const nameWidth = nameRight - nameX - (modern ? 57 : 0);
  if (photo) page.push({ kind: "photo", shape: data.photoShape, x: portraitX, y: 50, size: portrait });
  y = classic && photo ? 179 : 49;
  const top = y;
  const name = [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(" ");
  const center = (value: string, fontSize: number, weight: Weight) =>
    classic ? (WIDTH - measure(value, fontSize, weight)) / 2 : nameX;
  if (name) {
    const nameSize = Math.max(27, Math.min(41, 41 * nameWidth / measure(name, 41, 700)));
    for (const row of wrap(name, nameWidth, nameSize, 700)) {
      text(row, center(row, nameSize, 700), y + nameSize * 0.86, nameSize, 700, ink);
      y += nameSize * 1.21;
    }
  }
  if (data.role.trim()) {
    for (const row of wrap(data.role, nameWidth, 22, 600)) {
      text(row, center(row, 22, 600), y + 19, 22, 600, accent);
      y += 29;
    }
  }
  if (studio) {
    y = Math.max(y, photo ? top + portrait : top) + 23;
    page.unshift({ kind: "path", d: `M0 0H${WIDTH}V${y}H0Z`, x: 0, y: 0, scale: 1, stroke: false, color: tint(accent, 0.12) });
    line(margin, y, margin + 66, y, accent, 4);
  }
  const contacts = (["email", "phone", "location", "website"] as const)
    .filter(key => data[key].trim()).map(key => ({
      icon: key, text: data[key].trim(), href: key === "website" ? webUrl(data[key]) : undefined,
    }));
  for (const link of data.links) {
    const url = link.url.trim();
    if (!url) continue;
    const name = link.label.trim();
    contacts.push({ icon: "website", text: name ? name + " · " + url.replace(/^https?:\/\//i, "") : url, href: webUrl(url) });
  }
  if (contacts.length) y += 10;
  const contactSize = 14.3;
  const start = classic ? margin + 58 : nameX;
  const available = right - start - (classic ? 58 : 0);
  const colWidth = available * 0.54;
  for (let i = 0; i < contacts.length; i += 2) {
    const cells = contacts.slice(i, i + 2).map((contact, index) => ({
      ...contact, x: start + (index ? colWidth : 0),
      lines: wrap(contact.text, (index ? available - colWidth : colWidth) - 29, contactSize),
    }));
    const height = Math.max(...cells.map(c => c.lines.length)) * 20 + 5;
    ensure(height);
    for (const cell of cells) {
      page.push({ kind: "path", d: icons[cell.icon], color: accent, x: cell.x, y: y + 1, scale: 0.69, stroke: true });
      cell.lines.forEach((row, j) => text(row, cell.x + 24, y + 14 + 20 * j, contactSize, 400, body, 0, cell.href));
    }
    y += height;
  }
  if (!classic && photo) y = Math.max(y, top + portrait);
  if (classic || editorial) line(margin, y + 8, right, y + 8, accent, 2);
  y += 5;

  function heading(title: string, minRows: number) {
    const gap = (classic || studio ? 22 : 32) * spacing;
    const english = data.headingLang === "en";
    const name = english ? title.toUpperCase() : title;
    if (editorial) {
      if (page === labelPage) y = Math.max(y, labelBottom);
      const rows = wrap(name, bodyLeft - margin - 24, 16, 700);
      if (!ensure(gap + Math.max(minRows, rows.length * 23))) y += gap;
      line(margin, y - 9, right, y - 9, rule);
      let bodyTop = y;
      for (const row of rows) {
        if (ensure(23)) bodyTop = y;
        text(row, margin, y + 15, 16, 700, accent);
        y += 23;
      }
      labelPage = page;
      labelBottom = y;
      y = bodyTop;
      return;
    }
    const tracking = english && !thai.test(name) ? 1.6 : 0;
    const rows = wrap(name, inner - 45, 17.5 + tracking * 2, 700);
    if (!ensure(gap + 44 + (rows.length - 1) * 25 + minRows)) y += gap;
    if (framed) {
      const extraHeight = (rows.length - 1) * 25;
      const middle = y + 10 + extraHeight / 2;
      line(margin, middle, right, middle, tint(accent, 0.11), 32 + extraHeight);
    }
    for (const [i, row] of rows.entries()) {
      const w = measure(row, 17.5, 700) + tracking * row.length;
      const left = classic ? (WIDTH - w) / 2 : framed ? margin + 10 : margin;
      if (classic && left > margin + 17) line(margin, y + 11, left - 17, y + 11, rule);
      const end = text(row, left, y + 17, 17.5, 700, accent, tracking);
      if (!framed && end + 17 < right) line(end + 17, y + 10.5, right, y + 10.5, modern ? tint(accent, 0.32) : rule);
      y += i === rows.length - 1 ? 38 : 25;
    }
  }
  function paragraph(value: string, x = bodyLeft, bullet = false) {
    for (const [index, row] of wrap(value, right - x).entries()) {
      ensure(lineHeight);
      if (bullet && index === 0) circle(x - 13, y + size * 0.58, 2.65, body);
      text(row, x, y + size * 0.83);
      y += lineHeight;
    }
  }
  if (data.summary.trim()) {
    heading(label.summary, lineHeight * 2);
    paragraph(data.summary.trim());
  }

  function section(entries: Entry[], title: string) {
    const rows = entries.filter(hasEntry);
    if (!rows.length) return;
    const x = bodyLeft + (modern ? 26 : 0);
    let lastMarker = 0, lastPage = -1;
    for (const [index, item] of rows.entries()) {
      if (index) y += 19 * spacing;
      const dateWidth = Math.min(225, measure(item.period, 14.4, 400));
      const roleSize = 18.8 * scale;
      const role = item.title.trim() ? wrap(item.title, right - x - dateWidth - 19, roleSize, 700) : [];
      const dates = item.period.trim() ? wrap(item.period, 225, 14.4) : [];
      const lines = Math.max(role.length, dates.length);
      const titleHeight = lines * (roleSize * 1.38);
      const firstLines = titleHeight + (item.organization.trim() ? lineHeight : 0)
        + (item.detail.trim() || item.url?.trim() ? lineHeight : 0);
      if (index === 0) heading(title, firstLines);
      else ensure(firstLines);
      if (modern) {
        const mid = y + roleSize * 0.52;
        if (lastPage === pages.length) {
          line(margin + 6, lastMarker + 5, margin + 6, mid - 5, tint(accent, 0.3), 1.6);
        }
        circle(margin + 6, mid, 5.4, accent);
        lastPage = pages.length;
        lastMarker = mid;
      }
      role.forEach((row, j) => text(row, x, y + roleSize * (0.86 + 1.38 * j), roleSize, 700, ink));
      dates.forEach((row, j) => text(row, right - measure(row, 14.4, 400), y + roleSize * (0.8 + 1.38 * j), 14.4, 400, muted));
      y += titleHeight;
      if (item.organization.trim()) {
        for (const row of wrap(item.organization, right - x, size, 600)) {
          ensure(lineHeight);
          text(row, x, y + size * 0.83, size, 600, modern ? accent : muted);
          y += lineHeight;
        }
      }
      if (item.url?.trim()) {
        const href = webUrl(item.url);
        for (const row of wrap(item.url.trim(), right - x, 14.4)) {
          ensure(lineHeight);
          text(row, x, y + 14, 14.4, 400, accent, 0, href);
          y += lineHeight;
        }
      }
      for (const bullet of item.detail.split("\n").map(v => v.trim()).filter(Boolean)) {
        y += 2 * spacing;
        const list = !!(lines || item.organization || item.url);
        paragraph(bullet.replace(/^[•*-]\s*/, ""), list ? x + 18 : x, list);
      }
    }
  }
  for (const block of data.sections) {
    if (block.hidden) continue;
    const key = block.kind;
    const title = block.title.trim() || label[key];
    if (key === "skills" || key === "languages") {
      const values = contentLists(data[key]);
      if (!values.length) continue;
      heading(title, lineHeight);
      paragraph(values.join("   •   "));
    } else {
      section(entriesFor(data, block), title);
    }
  }

  // Use the existing bottom margin once pagination is final, so numbering never adds a page.
  const total = pages.length;
  if (data.pageNumbers === "always" || (data.pageNumbers === "auto" && total > 1)) {
    const footerSize = 11.5;
    for (const [index, sheet] of pages.entries()) {
      page = sheet;
      const value = data.headingLang === "th" ? `หน้า ${index + 1} จาก ${total}` : `Page ${index + 1} of ${total}`;
      const width = measure(value, footerSize, 400);
      const x = { left: margin, center: (WIDTH - width) / 2, right: right - width }[data.pageNumberPosition];
      text(value, x, HEIGHT - 34, footerSize, 400, "#94A3B8");
    }
  }
  return pages;
}
