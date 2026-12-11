export type Entry = { id: string; title: string; organization: string; period: string; detail: string };
export type Template = "Modern" | "Classic" | "Minimal";
export type Resume = {
  title: string;
  firstName: string;
  lastName: string;
  role: string;
  photo: string;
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
  chosenSample?: boolean;
};

export const colors = [
  ["น้ำเงิน", "#2F5DE7"], ["ม่วง", "#8154CE"], ["เขียว", "#138575"],
  ["ส้ม", "#DC6833"], ["ชมพู", "#D74D77"], ["ดำ", "#273449"],
] as const;

export const emptyResume: Resume = {
  title: "เรซูเม่ของฉัน", firstName: "", lastName: "", role: "", photo: "",
  email: "", phone: "", location: "", website: "", summary: "", work: [], education: [],
  skills: "", languages: "", template: "Modern", accent: colors[0][1], scale: 1, spacing: 1, headingLang: "en",
};

export const example: Resume = {
  ...emptyResume,
  firstName: "Pimchanok",
  lastName: "Srisuk",
  role: "Product Designer",
  photo: "/profile.jpg",
  email: "pim@example.com",
  phone: "+66 81 234 5678",
  location: "Bangkok, Thailand",
  website: "pimchanok.design",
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

export const headings = {
  en: { summary: "Profile", work: "Work Experience", education: "Education", skills: "Skills", languages: "Languages" },
  th: { summary: "เกี่ยวกับฉัน", work: "ประสบการณ์ทำงาน", education: "การศึกษา", skills: "ทักษะ", languages: "ภาษา" },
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

export function readDraft(): Resume {
  const raw = localStorage.getItem(draftKey);
  if (!raw) return emptyResume;
  const item = JSON.parse(raw);
  if (!item || Object.keys(emptyResume).some(key => typeof item[key] !== typeof emptyResume[key as keyof Resume])
    || ![item.work, item.education].every(entries => Array.isArray(entries)
      && entries.every(row => ["id", "title", "organization", "period", "detail"].every(key => typeof row?.[key] === "string")))
    || !["Modern", "Classic", "Minimal"].includes(item.template) || !["en", "th"].includes(item.headingLang)
    || !/^#[a-f0-9]{6}$/i.test(item.accent) || item.scale < 0.8 || item.scale > 1.3 || item.spacing < 0.6 || item.spacing > 1.5
    || (item.photo && item.photo !== example.photo && !item.photo.startsWith("data:image/jpeg;base64,"))) {
    throw new Error("Invalid resume data");
  }
  return item;
}

export function hasContent(data: Resume) {
  return [data.firstName, data.lastName, data.role, data.email, data.phone, data.location,
    data.website, data.summary, data.skills, data.languages, data.photo].some(value => value.trim())
    || [...data.work, ...data.education].some(row =>
      [row.title, row.organization, row.period, row.detail].some(value => value.trim()));
}

export async function preparePhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)
    throw new Error("ใช้รูป JPG, PNG หรือ WEBP ขนาดไม่เกิน 5 MB");
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 640;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 640, 640);
  ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 640, 640);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.93);
}
