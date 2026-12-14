import { colors, emptyResume, example, readDraft, type Resume, type Template } from "./resume";

export const designs = [
  { id: "Modern", accent: colors[0][1], caption: "เน้นตำแหน่งงานและลำดับประสบการณ์", theme: "blue" },
  { id: "Classic", accent: "#266957", caption: "จัดหัวเรื่องกึ่งกลาง ดูเป็นทางการ", theme: "mint" },
  { id: "Minimal", accent: "#784531", caption: "จัดชิดซ้าย เรียบง่าย อ่านได้ต่อเนื่อง", theme: "peach" },
] as const satisfies ReadonlyArray<{ id: Template; accent: string; caption: string; theme: string }>;

export const thaiExample: Resume = {
  ...example,
  headingLang: "th",
  firstName: "พิมพ์ชนก", lastName: "ศรีสุข", role: "นักออกแบบผลิตภัณฑ์",
  location: "กรุงเทพฯ ประเทศไทย",
  summary: "นักออกแบบผลิตภัณฑ์ที่ทำงานด้านอีคอมเมิร์ซและธนาคารดิจิทัลมากว่า 5 ปี ใช้การสัมภาษณ์และทดสอบกับผู้ใช้งานจริงเพื่อปรับขั้นตอนเปิดบัญชี โอนเงิน และชำระค่าสินค้าให้ง่ายขึ้น",
  work: [
    { ...example.work[0], title: "นักออกแบบผลิตภัณฑ์อาวุโส", period: "ม.ค. 2566 – ปัจจุบัน",
      detail: "ออกแบบขั้นตอนชำระเงินบนเว็บและมือถือใหม่ ช่วยให้อัตราการสั่งซื้อสำเร็จเพิ่มขึ้น 24%\nสร้างระบบออกแบบที่มีส่วนประกอบกว่า 80 ชิ้น ให้ทีมผลิตภัณฑ์ 4 ทีมใช้งานร่วมกัน" },
    { ...example.work[1], title: "นักออกแบบ UX/UI", period: "มิ.ย. 2563 – ธ.ค. 2565",
      detail: "ออกแบบขั้นตอนเริ่มใช้งานแอปธนาคารที่มีผู้ใช้กว่า 200,000 คน\nทดสอบกับผู้ใช้และปรับขั้นตอนลงทะเบียน ลดอัตราการออกกลางคันได้ 18%" },
  ],
  education: [{ ...example.education[0], title: "ศิลปกรรมศาสตรบัณฑิต สาขาออกแบบนิเทศศิลป์",
    organization: "จุฬาลงกรณ์มหาวิทยาลัย", period: "2559 – 2563" }],
  skills: "Figma, การทำต้นแบบ, การวิจัยผู้ใช้, ระบบออกแบบ, การออกแบบปฏิสัมพันธ์",
  languages: "ไทย (ภาษาแม่), อังกฤษ (ระดับใช้งานได้ดี)",
};

export function initialDraft(raw?: string | null): Resume {
  const draft = readDraft(raw);
  if (draft === emptyResume || draft.chosenSample) return draft;

  // Older versions saved a demo automatically on template selection. Keep all user edits.
  const { template, accent, scale, spacing, headingLang } = draft;
  const design = { template, accent, scale, spacing, headingLang };
  const isDemo = [example, thaiExample].some(sample => {
    const original = { ...sample, ...design };
    return (Object.keys(original) as (keyof Resume)[]).every(key =>
      JSON.stringify(draft[key]) === JSON.stringify(original[key]));
  });
  return isDemo ? { ...emptyResume, ...design } : draft;
}

export function openDesign(draft: Resume, query: string): Resume {
  const params = new URLSearchParams(query);
  const design = designs.find(item => item.id === params.get("template"));
  if (!design) return draft;
  const language = params.get("lang") === "th" ? "th" : "en";
  return { ...draft, template: design.id, accent: design.accent, headingLang: language };
}
