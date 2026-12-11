import PDFDocument from "pdfkit";
import { brandName } from "./brand";
import { fontFiles, type Resume } from "./resume";
import { WIDTH, type Shape } from "./document";

export async function createPdf(data: Resume, pages: Shape[][]) {
  async function load(path: string) {
    const response = await fetch(path);
    if (!response.ok) throw new Error("Resource unavailable");
    return response.arrayBuffer();
  }
  const files: Record<string, ArrayBuffer> = {};
  await Promise.all(Object.entries(fontFiles).flatMap(([name, names]) => names.map(async (file, i) => {
    const key = name + [400, 600, 700][i];
    if (key === "Inter400" || pages.some(page => page.some(shape =>
      shape.kind === "text" && shape.face + shape.weight === key)))
      files[key] = await load("/fonts/" + file);
  })));
  const photo = data.photo ? await load(data.photo) : null;
  // PDFKit accepts a font buffer here, while the DefinitelyTyped constructor only lists string paths.
  const pdf = new PDFDocument({
    autoFirstPage: false, font: files.Inter400 as unknown as string,
    info: { Title: data.title || "Resume", Creator: brandName },
  });
  const chunks: BlobPart[] = [];
  const result = new Promise<Blob>((resolve, reject) => {
    pdf.on("data", (chunk: Uint8Array) => chunks.push(new Uint8Array(chunk)));
    pdf.on("end", () => resolve(new Blob(chunks, { type: "application/pdf" })));
    pdf.on("error", reject);
  });
  for (const page of pages) {
    pdf.addPage({ size: "A4", margin: 0 });
    pdf.scale(pdf.page.width / WIDTH);
    for (const s of page) {
      switch (s.kind) {
        case "text":
          pdf.font(files[s.face + s.weight]).fontSize(s.size).fillColor(s.color)
            .text(s.value, s.x, s.y, { lineBreak: false, baseline: "alphabetic", characterSpacing: s.spacing });
          if (s.href) pdf.link(s.x, s.y - s.size, s.width, s.size * 1.25, s.href);
          break;
        case "line":
          pdf.moveTo(s.x, s.y).lineTo(s.endX, s.endY).lineWidth(s.width).stroke(s.color);
          break;
        case "circle":
          pdf.circle(s.x, s.y, s.r).fill(s.color);
          break;
        case "path":
          pdf.save().translate(s.x, s.y).scale(s.scale).path(s.d);
          if (s.stroke) pdf.lineWidth(1.9).lineCap("round").lineJoin("round").stroke(s.color);
          else pdf.fill(s.color);
          pdf.restore();
          break;
        case "photo":
          if (photo) {
            const radius = s.size / 2;
            pdf.save();
            if (s.shape === "circle") pdf.circle(s.x + radius, s.y + radius, radius).clip();
            pdf.image(photo, s.x, s.y, { width: s.size, height: s.size });
            pdf.restore();
          }
      }
    }
  }
  pdf.end();
  return result;
}

export async function downloadPdf(data: Resume, pages: Shape[][]) {
  const url = URL.createObjectURL(await createPdf(data, pages));
  const link = document.createElement("a");
  link.href = url;
  link.download = (data.title.trim().replace(/[\\/:*?"<>|]/g, "-") || "Resume") + ".pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
