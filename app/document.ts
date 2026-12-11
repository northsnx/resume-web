import { contentLists, headings, type Entry, type Resume } from "./resume";

export const WIDTH = 794;
export const HEIGHT = 1123;
export type Weight = 400 | 600 | 700;
export type Face = "Inter" | "Thai";
export type Measure = (value: string, size: number, weight: Weight) => number;
export type Shape =
  | { kind: "text"; x: number; y: number; value: string; size: number; weight: Weight; color: string; spacing: number; face: Face }
  | { kind: "line"; x: number; y: number; endX: number; endY: number; width: number; color: string }
  | { kind: "circle"; x: number; y: number; r: number; color: string }
  | { kind: "photo"; x: number; y: number; size: number }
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
  const margin = 53, right = WIDTH - margin, inner = right - margin;
  const size = 16.7 * scale, lineHeight = size * 1.56;
  let y = 0;
  let page: Shape[] = [];
  const pages = [page];

  function line(x: number, y: number, endX: number, endY: number, color: string, width = 1.4) {
    page.push({ kind: "line", x, y, endX, endY, color, width });
  }
  function circle(x: number, y: number, r: number, color: string) {
    page.push({ kind: "circle", x, y, r, color });
  }
  function text(value: string, x: number, baseline: number, fontSize = size, weight: Weight = 400,
    color = body, tracking = 0) {
    for (const part of value.match(runPattern) ?? []) {
      const face = thai.test(part) ? "Thai" : "Inter";
      page.push({ kind: "text", x, y: baseline, value: part, size: fontSize, weight,
        color, spacing: tracking, face });
      x += measure(part, fontSize, weight) + tracking * part.length;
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
    page = [];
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
  if (!modern && !classic) line(0, 5, WIDTH, 5, accent, 10);
  const portrait = classic ? 108 : 136;
  const nameX = photo && !classic ? margin + portrait + 30 : margin;
  const nameWidth = right - nameX - (modern ? 57 : 0);
  if (photo) page.push({ kind: "photo", x: classic ? (WIDTH - portrait) / 2 : margin, y: 50, size: portrait });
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
  const contacts = (["email", "phone", "location", "website"] as const).filter(key => data[key].trim());
  if (contacts.length) y += 10;
  const contactSize = 14.3;
  const start = classic ? margin + 58 : nameX;
  const available = right - start - (classic ? 58 : 0);
  const colWidth = available * 0.54;
  for (let i = 0; i < contacts.length; i += 2) {
    const cells = contacts.slice(i, i + 2).map((key, index) => ({
      key, x: start + (index ? colWidth : 0),
      lines: wrap(data[key], (index ? available - colWidth : colWidth) - 29, contactSize),
    }));
    const height = Math.max(...cells.map(c => c.lines.length)) * 20 + 5;
    ensure(height);
    for (const cell of cells) {
      page.push({ kind: "path", d: icons[cell.key], color: accent, x: cell.x, y: y + 1, scale: 0.69, stroke: true });
      cell.lines.forEach((row, j) => text(row, cell.x + 24, y + 14 + 20 * j, contactSize, 400, body));
    }
    y += height;
  }
  if (!classic && photo) y = Math.max(y, top + portrait);
  if (classic) line(margin, y + 8, right, y + 8, accent, 2);
  y += 5;

  function heading(title: string, minRows: number) {
    const gap = 32 * spacing;
    if (!ensure(gap + 44 + minRows)) y += gap;
    const english = data.headingLang === "en";
    const name = english ? title.toUpperCase() : title;
    const tracking = english ? 1.6 : 0;
    const w = measure(name, 17.5, 700) + tracking * name.length;
    const left = classic ? (WIDTH - w) / 2 : margin;
    if (classic) line(margin, y + 11, left - 17, y + 11, rule);
    const end = text(name, left, y + 17, 17.5, 700, accent, tracking);
    line(end + 17, y + 10.5, right, y + 10.5, modern ? tint(accent, 0.32) : rule);
    y += 38;
  }
  function paragraph(value: string, x = margin, bullet = false) {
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
    const rows = entries.filter(row => [row.title, row.organization, row.period, row.detail].some(s => s.trim()));
    if (!rows.length) return;
    heading(title, lineHeight * 3.4);
    const x = margin + (modern ? 26 : 0);
    let lastMarker = 0, lastPage = -1;
    for (const [index, item] of rows.entries()) {
      if (index) y += 19 * spacing;
      const dateWidth = Math.min(225, measure(item.period, 14.4, 400));
      const roleSize = 18.8 * scale;
      const role = wrap(item.title, right - x - dateWidth - 19, roleSize, 700);
      const dates = wrap(item.period, 225, 14.4);
      const lines = Math.max(role.length, dates.length);
      const titleHeight = lines * (roleSize * 1.38);
      ensure(titleHeight + (item.organization ? lineHeight : 0) + (item.detail ? lineHeight : 0));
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
      for (const bullet of item.detail.split("\n").map(v => v.trim()).filter(Boolean)) {
        y += 2 * spacing;
        paragraph(bullet.replace(/^[•*-]\s*/, ""), x + 18, true);
      }
    }
  }
  section(data.work, label.work);
  section(data.education, label.education);
  for (const key of ["skills", "languages"] as const) {
    const values = contentLists(data[key]);
    if (!values.length) continue;
    heading(label[key], lineHeight);
    paragraph(values.join("   •   "));
  }
  return pages;
}
