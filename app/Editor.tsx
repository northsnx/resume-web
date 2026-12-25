import { useState } from "react";
import {
  Check, ChevronDown, ChevronUp, FilePlus2, Globe, Mail, MapPin,
  Palette, Phone, Plus, RotateCcw, Trash2, UserRound, type LucideIcon,
} from "lucide-react";
import { colors, defaultSettings, designs, entriesFor, example, headings, isExtra, newEntry, newId, type Entry, type Resume, type ResumeSection } from "./resume";
import { layoutResume, type Measure } from "./document";
import Paper from "./Paper";
import { thaiExample } from "./showcase";
import PhotoPicker from "./PhotoPicker";
import SectionList from "./SectionList";

type Change = (patch: Partial<Resume>, group?: string) => void;
type EditProps = { data: Resume; change: Change };
type FieldProps = {
  label: string; value: string; onEdit: (value: string) => void; placeholder?: string; name?: string;
  icon?: LucideIcon; full?: boolean; multiline?: boolean; limit?: number; type?: "email" | "tel" | "text";
};

function Field({ label, value, onEdit, placeholder, name, icon: Icon, full, multiline, limit = 100, type = "text" }: FieldProps) {
  const props = { value, placeholder, name, maxLength: limit, autoComplete: "off", spellCheck: false };
  return <label className={`field${full ? " wide" : ""}`}>
    <span className="label-row">{label}{multiline && <span className="counter">{value.length}/{limit}</span>}</span>
    <span className="input-box">
      {Icon && <Icon size={17} aria-hidden />}
      {multiline
        ? <textarea {...props} rows={4} onChange={e => onEdit(e.target.value)} />
        : <input {...props} type={type} onChange={e => onEdit(e.target.value)} />}
    </span>
  </label>;
}

function Profile({ data, change }: EditProps) {
  function field(key: "firstName" | "lastName" | "role" | "email" | "phone" | "location" | "website" | "summary") {
    return { name: key, value: data[key], onEdit: (text: string) => change({ [key]: text }, key) };
  }
  function links(next: Resume["links"], group?: string) { change({ links: next }, group); }
  return <>
    <PhotoPicker data={data} change={change}/>
    <div className="form-grid">
      <Field label="ชื่อ" {...field("firstName")} placeholder="ชื่อจริง" limit={50} />
      <Field label="นามสกุล" {...field("lastName")} placeholder="นามสกุล" limit={50} />
      <Field label="ตำแหน่งงาน" {...field("role")} placeholder="เช่น Product Designer" full />
      <Field label="อีเมล" {...field("email")} icon={Mail} type="email" placeholder="name@example.com" />
      <Field label="เบอร์โทรศัพท์" {...field("phone")} icon={Phone} type="tel" placeholder="08X XXX XXXX" limit={40} />
      <Field label="ที่อยู่" {...field("location")} icon={MapPin} placeholder="เมือง, ประเทศ" />
      <Field label="เว็บไซต์" {...field("website")} icon={Globe} placeholder="ลิงก์พอร์ตโฟลิโอ" />
      <div className="profile-links wide">
        {data.links.map((link, index) => {
          const update = (key: "label" | "url", text: string) =>
            links(data.links.map(item => item.id === link.id ? { ...item, [key]: text } : item), link.id + key);
          return <div key={link.id} className="profile-link">
            <Field label="ชื่อลิงก์" value={link.label} placeholder="LinkedIn" limit={36} onEdit={v => update("label", v)}/>
            <Field label="URL" value={link.url} placeholder="https://…" limit={300} onEdit={v => update("url", v)}/>
            <button className="icon-button danger" aria-label={`ลบลิงก์ที่ ${index + 1}`} title="ลบลิงก์"
              onClick={() => links(data.links.filter(item => item.id !== link.id))}><Trash2 size={16}/></button>
          </div>;
        })}
        <button className="text-button" onClick={() => links([...data.links, { id: newId(), label: "", url: "" }])}>
          <Plus size={15}/>เพิ่มลิงก์</button>
        {!data.links.length && <span className="hint">LinkedIn, GitHub, Portfolio</span>}
      </div>
      <Field label="เกี่ยวกับฉัน" {...field("summary")} full multiline limit={500} placeholder="เล่าประสบการณ์ จุดเด่น และเป้าหมายของคุณสั้น ๆ" />
    </div>
  </>;
}

const fields = {
  work: ["ตำแหน่งงาน", "บริษัท", "ช่วงเวลา", "ผลงานและหน้าที่"],
  education: ["วุฒิการศึกษา / สาขา", "สถาบัน", "ช่วงเวลา", "รายละเอียดเพิ่มเติม"],
  projects: ["ชื่อโปรเจกต์", "เทคโนโลยี / เครื่องมือ", "ช่วงเวลา", "บทบาทและผลงาน"],
  certifications: ["ชื่อใบรับรอง", "หน่วยงานที่ออก", "วันที่ได้รับ / หมดอายุ", "รายละเอียดเพิ่มเติม"],
  awards: ["ชื่อรางวัล", "หน่วยงานที่มอบ", "ปีที่ได้รับ", "รายละเอียดเพิ่มเติม"],
  volunteering: ["ชื่อกิจกรรม", "องค์กร / บทบาท", "ช่วงเวลา", "สิ่งที่ทำและผลลัพธ์"],
  courses: ["ชื่อหลักสูตร", "สถาบัน", "ช่วงเวลา", "สิ่งที่ได้เรียนรู้"],
  custom: ["ชื่อรายการ", "รายละเอียดรอง", "ช่วงเวลา", "เนื้อหา"],
};

function Entries({ data, change, section }: EditProps & { section: ResumeSection }) {
  const rows = entriesFor(data, section);
  const { kind } = section;
  if (kind === "skills" || kind === "languages") return null;
  const labels = fields[kind];
  function update(next: Entry[], key?: string) {
    if (kind === "work" || kind === "education") change({ [kind]: next }, key);
    else change({ sections: data.sections.map(item => item.id === section.id ? { ...item, entries: next } : item) }, key);
  }
  function move(i: number, to: number) {
    const next = rows.slice();
    next.splice(to, 0, ...next.splice(i, 1));
    update(next);
  }
  return <div className="entries">
    {rows.map((row, i) => {
      function field(key: keyof Omit<Entry, "id">) {
        return { value: row[key] ?? "", onEdit: (text: string) => update(rows.map(item =>
          item.id === row.id ? { ...item, [key]: text } : item), row.id + key) };
      }
      return <div className="entry" key={row.id}>
        <div className="entry-head">
          <strong>{row.title || (kind === "work" ? "ประสบการณ์ใหม่" : kind === "education" ? "การศึกษาใหม่" : "รายการที่ " + (i + 1))}</strong>
          <button className="icon-button" disabled={i === 0} aria-label="เลื่อนขึ้น" title="เลื่อนขึ้น" onClick={() => move(i, i - 1)}><ChevronUp size={17}/></button>
          <button className="icon-button" disabled={i === rows.length - 1} aria-label="เลื่อนลง" title="เลื่อนลง" onClick={() => move(i, i + 1)}><ChevronDown size={17}/></button>
          <button className="icon-button danger" aria-label="ลบรายการ" title="ลบรายการ" onClick={() => update(rows.filter(item => item.id !== row.id))}><Trash2 size={16}/></button>
        </div>
        <div className="form-grid">
          <Field label={labels[0]} {...field("title")} full />
          <Field label={labels[1]} {...field("organization")} />
          <Field label={labels[2]} {...field("period")} placeholder={kind === "certifications" || kind === "awards" ? "2026" : "2020 – 2024"} limit={45} />
          {isExtra(kind) && <Field label="ลิงก์" full limit={300} icon={Globe} placeholder="https://…" {...field("url")}/>}
          <Field label={labels[3]} multiline full limit={1600} placeholder="พิมพ์หนึ่งรายการต่อบรรทัด" {...field("detail")} />
        </div>
      </div>;
    })}
    <button className="add-entry" onClick={() => update([...rows, newEntry()])}><Plus size={18}/>
      {kind === "custom" ? "เพิ่มรายการ" : "เพิ่ม" + headings.th[kind]}</button>
  </div>;
}

export function Content({ data, change, reset, profileOpen, setProfileOpen }: EditProps & {
  reset: (action: "blank" | "example") => void; profileOpen: boolean; setProfileOpen: (open: boolean) => void;
}) {
  const showingSample = [example, thaiExample].some(sample =>
    data.firstName === sample.firstName && data.lastName === sample.lastName &&
    data.email === sample.email && data.work[0]?.id === sample.work[0].id);
  return <div className="content-tab">
    <section className="form-section">
      <div className="section-heading"><h2><button className="section-button" aria-expanded={profileOpen}
        onClick={() => setProfileOpen(!profileOpen)}>
        <span className="section-icon"><UserRound size={20}/></span>ข้อมูลส่วนตัว
        <ChevronDown size={19} className={profileOpen ? "up" : ""}/>
      </button></h2>
      {showingSample && <button className="start-blank" onClick={() => reset("blank")}>
        <FilePlus2 size={15}/>เริ่มจากหน้าว่าง
      </button>}</div>
      {profileOpen && <div className="section-body"><Profile data={data} change={change}/></div>}
    </section>
    <SectionList data={data} change={change}>
      {section => {
        const key = section.kind;
        if (key !== "skills" && key !== "languages") return <Entries data={data} change={change} section={section}/>;
        return <>
          <Field label={key === "skills" ? "ทักษะของคุณ" : "ภาษาและระดับความชำนาญ"} full multiline limit={800} value={data[key]}
            placeholder={key === "skills" ? "Figma, Photoshop, UX Research" : "ไทย (ภาษาแม่), อังกฤษ (ดี)"}
            onEdit={text => change({ [key]: text }, key)} />
          <p className="hint">คั่นแต่ละรายการด้วยเครื่องหมายจุลภาคหรือขึ้นบรรทัดใหม่</p>
        </>;
      }}
    </SectionList>
    <div className="reset-actions">
      <button className="secondary" onClick={() => reset("blank")}><FilePlus2 size={16}/>เริ่มใหม่</button>
      <button className="text-button" onClick={() => reset("example")}><RotateCcw size={15}/>ใช้ข้อมูลตัวอย่าง</button>
    </div>
    <p className="privacy">บันทึกอัตโนมัติเฉพาะในเบราว์เซอร์นี้</p>
  </div>;
}

function Swatches({ data, change }: EditProps) {
  return <div className="swatches" role="group" aria-label="สีเรซูเม่">
    {colors.map(([name, hex]) => <button key={hex} className="swatch" style={{ backgroundColor: hex, color: hex }}
      aria-label={`สี${name}`} title={`สี${name}`} aria-pressed={data.accent.toUpperCase() === hex} onClick={() => change({ accent: hex })}>
      {data.accent.toUpperCase() === hex && <Check size={13} color="#fff" strokeWidth={3}/>}
    </button>)}
    <label className="custom-swatch" title="เลือกสีเอง">
      <Plus size={14}/><input type="color" value={data.accent} aria-label="เลือกสีเอง" onChange={e => change({ accent: e.target.value.toUpperCase() }, "accent")} />
    </label>
  </div>;
}

export function Templates({ data, change, measure }: EditProps & { measure: Measure }) {
  return <div className="settings-tab">
    <h2>เลือกเทมเพลต</h2>
    <div className="template-grid">
      {designs.map(({ id: template }) => {
        const active = data.template === template;
        return <button key={template} onClick={() => change({ template })} aria-pressed={active}>
          <div className="thumbnail">
            <Paper page={layoutResume({ ...(data.headingLang === "th" ? thaiExample : example), template, accent: data.accent, spacing: 0.72 }, measure)[0]} photo={example.photo} index={0}/>
            {active && <span><Check size={16}/></span>}
          </div>
          {template}
        </button>;
      })}
    </div>
  </div>;
}

function HexColorField({ data, change }: EditProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const value = draft ?? data.accent.toUpperCase();
  const complete = /^#?(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
  const invalid = !/^#?[0-9a-f]{0,6}$/i.test(value) || (submitted && !complete);

  function apply(text: string) {
    const digits = text.replace(/^#/, "").toUpperCase();
    const hex = "#" + (digits.length === 3 ? digits.replace(/./g, "$&$&") : digits);
    if (hex !== data.accent.toUpperCase()) change({ accent: hex }, "hex");
    setDraft(null);
    setSubmitted(false);
  }

  return <>
    <label className={`color-value${invalid ? " invalid" : ""}`}>
      <span className="hex-label">HEX</span>
      <span className="hex-chip" style={{ backgroundColor: data.accent }} />
      <input type="text" aria-label="โค้ดสี HEX" placeholder="#2F5DE7" value={value}
        autoComplete="off" spellCheck={false} autoCapitalize="characters" enterKeyHint="done"
        aria-invalid={invalid} aria-describedby={invalid ? "hex-error" : undefined}
        onFocus={event => event.currentTarget.select()}
        onChange={event => {
          const text = event.target.value.trim();
          if (/^#?[0-9a-f]{6}$/i.test(text)) apply(text);
          else { setDraft(text); setSubmitted(false); }
        }}
        onBlur={() => {
          if (draft !== null && complete) apply(value);
          else { setDraft(null); setSubmitted(false); }
        }}
        onKeyDown={event => {
          if (event.key === "Escape") {
            event.stopPropagation();
            setDraft(null);
            setSubmitted(false);
          }
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            if (complete) event.currentTarget.blur();
            else setSubmitted(true);
          }
        }} />
    </label>
    {invalid && <p id="hex-error" className="error" role="alert">ใช้ตัวเลข 0–9 หรือ A–F จำนวน 3 หรือ 6 หลัก เช่น #784531</p>}
  </>;
}

const settings = [
  { key: "headingLang", title: "ภาษาของหัวข้อ", options: [["en", "English"], ["th", "ไทย"]] },
  { key: "scale", title: "ขนาดตัวอักษรเนื้อหา", options: [[0.9, "เล็ก"], [1, "กลาง"], [1.1, "ใหญ่"]] },
  { key: "spacing", title: "ระยะห่างระหว่างส่วน", options: [[0.72, "กระชับ"], [1, "ปกติ"], [1.25, "โปร่ง"]] },
  { key: "pageNumbers", title: "เลขหน้า", options: [["auto", "Auto"], ["always", "แสดงเสมอ"], ["hide", "ซ่อน"]] },
  { key: "pageNumberPosition", title: "ตำแหน่งเลขหน้า", options: [["left", "ซ้ายล่าง"], ["center", "กลางล่าง"], ["right", "ขวาล่าง"]] },
] as const;

export function Settings({ data, change }: EditProps) {
  return <div className="settings-tab">
    <h2>ปรับแต่งเรซูเม่</h2>
    <div className="setting">
      <h3><Palette size={18}/>สีหลัก</h3>
      <Swatches data={data} change={change}/>
      <HexColorField data={data} change={change}/>
    </div>
    {settings.map(({ key, title, options }) => {
      if (key === "pageNumberPosition" && data.pageNumbers === "hide") return null;
      return <div className="setting" key={key}>
        <h3>{title}</h3>
        <div className="choice-row" role="group" aria-label={title}>
          {options.map(([value, label]) => <button key={value} aria-pressed={value === data[key]}
            onClick={() => change({ [key]: value })}>{label}</button>)}
        </div>
        {key === "pageNumbers" && <p className="hint">Auto แสดงเลขหน้าเมื่อเรซูเม่มี 2 หน้าขึ้นไป</p>}
      </div>;
    })}
    <button className="text-button" onClick={() => change(defaultSettings)}>
      <RotateCcw size={16}/>คืนค่าการออกแบบ
    </button>
  </div>;
}
