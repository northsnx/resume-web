export type Entry = { id: string; title: string; organization: string; period: string; detail: string; url?: string };
export type ProfileLink = { id: string; label: string; url: string };
export type PhotoShape = "circle" | "square";
export type Crop = { zoom: number; x: number; y: number };
export const centerCrop: Crop = { zoom: 1, x: 0.5, y: 0.5 };

export const coreKinds = ["work", "education", "skills", "languages"] as const;
export const extraKinds = ["projects", "certifications", "awards", "volunteering", "courses", "custom"] as const;
export type ExtraKind = typeof extraKinds[number];
export type SectionKind = typeof coreKinds[number] | ExtraKind;
export type ResumeSection = {
  id: string; kind: SectionKind; title: string; hidden: boolean; entries: Entry[];
};

export function isExtra(kind: SectionKind): kind is ExtraKind {
  return extraKinds.some(value => value === kind);
}

export const headings = {
  en: {
    summary: "Profile", work: "Work Experience", education: "Education", skills: "Skills", languages: "Languages",
    projects: "Projects", certifications: "Certifications", awards: "Honors & Awards",
    volunteering: "Activities & Volunteering", courses: "Courses & Training", custom: "Additional Information",
  },
  th: {
    summary: "เกี่ยวกับฉัน", work: "ประสบการณ์ทำงาน", education: "การศึกษา", skills: "ทักษะ", languages: "ภาษา",
    projects: "โปรเจกต์", certifications: "ใบรับรอง", awards: "รางวัลและความสำเร็จ",
    volunteering: "กิจกรรมและจิตอาสา", courses: "หลักสูตรและการอบรม", custom: "กำหนดหัวข้อเอง",
  },
};

export function newId() {
  // A phone opening a development server over LAN HTTP has no randomUUID.
  return crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join("-");
}

export function newEntry(): Entry {
  return { id: newId(), title: "", organization: "", period: "", detail: "" };
}

export function entriesFor(data: Resume, section: ResumeSection) {
  return section.kind === "work" || section.kind === "education" ? data[section.kind] : section.entries;
}

export function hasEntry(row: Entry) {
  return [row.title, row.organization, row.period, row.detail, row.url].some(value => value?.trim());
}

export function webUrl(text: string) {
  const value = text.trim();
  if (!value || /\s/.test(value)) return;
  try {
    const url = new URL(/^[a-z][\w+.-]*:/i.test(value) ? value : "https://" + value);
    if (["http:", "https:"].includes(url.protocol) && url.hostname && !url.username && !url.password) return url.href;
  } catch { /* An incomplete link stays plain text while typing. */ }
}

export type Template = typeof designs[number]["id"];
export type Resume = {
  title: string;
  firstName: string;
  lastName: string;
  role: string;
  photo: string;
  photoSource: string;
  photoShape: PhotoShape;
  crop: Crop;
  links: ProfileLink[];
  sections: ResumeSection[];
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  work: Entry[];
  education: Entry[];
  skills: string;
  languages: string;
  template: Template;
  accent: string;
  scale: number;
  spacing: number;
  headingLang: "en" | "th";
  pageNumbers: "auto" | "always" | "hide";
  pageNumberPosition: "left" | "center" | "right";
  chosenSample?: boolean;
};

export const colors = [
  ["น้ำเงิน", "#2F5DE7"], ["ม่วง", "#8154CE"], ["เขียว", "#138575"],
  ["ส้ม", "#DC6833"], ["ชมพู", "#D74D77"], ["ดำ", "#273449"],
] as const;

export const designs = [
  { id: "Modern", accent: colors[0][1], caption: "เน้นตำแหน่งงานและลำดับประสบการณ์", theme: "blue" },
  { id: "Classic", accent: "#266957", caption: "จัดหัวเรื่องกึ่งกลาง ดูเป็นทางการ", theme: "mint" },
  { id: "Minimal", accent: "#784531", caption: "จัดชิดซ้าย เรียบง่าย อ่านได้ต่อเนื่อง", theme: "peach" },
  { id: "Studio", accent: "#69479B", caption: "แถบสีอ่อนเน้นชื่อ วางรูปโปรไฟล์ด้านขวา", theme: "lilac" },
  { id: "Editorial", accent: "#315B71", caption: "แยกหัวข้อไว้คอลัมน์ซ้าย ไล่อ่านประสบการณ์ทางขวา", theme: "sand" },
  { id: "Frame", accent: "#863F54", caption: "กรอบเส้นบางรอบหน้า แยกแต่ละหมวดด้วยแถบสี", theme: "rose" },
] as const;

export const defaultSettings = {
  accent: colors[0][1], scale: 1, spacing: 1, headingLang: "en",
  pageNumbers: "auto", pageNumberPosition: "right",
} as const;

export function designOf(data: Resume) {
  const { template, accent, scale, spacing, headingLang, pageNumbers, pageNumberPosition } = data;
  return { template, accent, scale, spacing, headingLang, pageNumbers, pageNumberPosition };
}

export const emptyResume: Resume = {
  title: "เรซูเม่ของฉัน", firstName: "", lastName: "", role: "", photo: "",
  photoSource: "", photoShape: "circle", crop: centerCrop, links: [],
  sections: coreKinds.map(kind => ({ id: kind, kind, title: "", hidden: false, entries: [] })),
  email: "", phone: "", location: "", website: "", summary: "", work: [], education: [],
  skills: "", languages: "", template: "Modern", ...defaultSettings,
};

export const example: Resume = {
  ...emptyResume,
  firstName: "Northvincent Oliver",
  lastName: "Jonathan",
  role: "Product Designer",
  photo: "/profile.jpg",
  email: "northvincent@example.com",
  phone: "+66 81 234 5678",
  location: "Bangkok, Thailand",
  website: "example.com/northvincent",
  summary: "Product Designer with 5+ years of experience in e-commerce and digital banking. I use customer interviews and usability tests to make it easier to open an account, send money, and check out online.",
  work: [
    {
      id: "w1", title: "Senior Product Designer", organization: "Flow Studio", period: "Jan 2023 – Present",
      detail: "Redesigned checkout for web and mobile, increasing conversion by 24%.\nBuilt a design system of 80+ components used by four product teams.",
    },
    {
      id: "w2", title: "UX/UI Designer", organization: "Pixelcraft", period: "Jun 2020 – Dec 2022",
      detail: "Designed onboarding flows for a mobile banking app with 200,000 users.\nRan usability tests and simplified sign-up, reducing drop-off by 18%.",
    },
  ],
  education: [
    { id: "e1", title: "B.A. in Communication Design", organization: "Chulalongkorn University", period: "2016 – 2020", detail: "" },
  ],
  skills: "Figma, Prototyping, User Research, Design Systems, Interaction Design",
  languages: "Thai (Native), English (Professional)",
};

export const fontFiles = {
  Inter: ["Inter_400Regular.ttf", "Inter_600SemiBold.ttf", "Inter_700Bold.ttf"],
  Thai: ["NotoSansThai_400Regular.ttf", "NotoSansThai_600SemiBold.ttf", "NotoSansThai_700Bold.ttf"],
};

export function contentLists(value: string) {
  return value.split(/[,\n]/).map(v => v.trim()).filter(Boolean);
}

// Keep the original key so a brand change never hides an existing draft.
export const draftKey = "resumate.v1";

function validEntries(value: unknown) {
  return Array.isArray(value) && value.every(row => row && typeof row === "object"
    && ["id", "title", "organization", "period", "detail"].every(key => typeof row[key] === "string")
    && (row.url === undefined || typeof row.url === "string"));
}

function validSections(sections: ResumeSection[]) {
  return Array.isArray(sections) && sections.every(s => s && typeof s.id === "string"
    && [...coreKinds, ...extraKinds].includes(s.kind) && typeof s.title === "string"
    && typeof s.hidden === "boolean" && validEntries(s.entries))
    && new Set(sections.map(s => s.id)).size === sections.length
    && coreKinds.every(kind => sections.filter(s => s.kind === kind).length === 1);
}

export function readDraft(raw = localStorage.getItem(draftKey)): Resume {
  if (!raw) return emptyResume;
  const saved = JSON.parse(raw);
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) throw new Error("Invalid resume data");
  // Supply defaults for settings and fields added after the draft was saved.
  const item: Resume = { ...emptyResume, ...saved };
  if (Object.keys(emptyResume).some(key => typeof item[key as keyof Resume] !== typeof emptyResume[key as keyof Resume])
    || !validEntries(item.work) || !validEntries(item.education) || !validSections(item.sections)
    || !Array.isArray(item.links) || !item.links.every(link => link && typeof link.id === "string"
      && typeof link.label === "string" && typeof link.url === "string")
    || !designs.some(design => design.id === item.template) || !["en", "th"].includes(item.headingLang)
    || !["auto", "always", "hide"].includes(item.pageNumbers) || !["left", "center", "right"].includes(item.pageNumberPosition)
    || !/^#[a-f0-9]{6}$/i.test(item.accent) || item.scale < 0.8 || item.scale > 1.3 || item.spacing < 0.6 || item.spacing > 1.5
    || !["circle", "square"].includes(item.photoShape) || !item.crop
    || ![item.crop.x, item.crop.y].every(n => Number.isFinite(n) && n >= 0 && n <= 1)
    || !Number.isFinite(item.crop.zoom) || item.crop.zoom < 1 || item.crop.zoom > 4
    || [item.photo, item.photoSource].some(src => src && src !== example.photo && !src.startsWith("data:image/jpeg;base64,"))) {
    throw new Error("Invalid resume data");
  }
  return item;
}

export function hasContent(data: Resume, visibleOnly = false) {
  return [data.firstName, data.lastName, data.role, data.email, data.phone, data.location,
    data.website, data.summary, data.photo].some(value => value.trim())
    || data.links.some(link => link.url.trim())
    || data.sections.some(section => {
      if (visibleOnly && section.hidden) return false;
      const { kind } = section;
      if (kind === "skills" || kind === "languages") return contentLists(data[kind]).length > 0;
      return entriesFor(data, section).some(hasEntry);
    });
}
