import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import {
  Award, BriefcaseBusiness, Camera, Check, ChevronDown, ChevronUp, FilePlus2, Globe, GraduationCap,
  Languages, Mail, MapPin, Palette, Phone, Plus, RotateCcw, Trash2, Upload, UserRound, type LucideIcon,
} from "lucide-react";
import { colors, contentLists, example, preparePhoto, type Entry, type Resume, type Template } from "./resume";
import { layoutResume, type Measure } from "./document";
import Paper from "./Paper";
import { thaiExample } from "./showcase";

type Change = (patch: Partial<Resume>, group?: string) => void;
type EditProps = { data: Resume; change: Change };
type Section = "profile" | "work" | "education" | "skills" | "languages";
type FieldProps = {
  label: string; value: string; onEdit: (value: string) => void; placeholder?: string;
  icon?: LucideIcon; full?: boolean; multiline?: boolean; limit?: number; type?: "email" | "tel" | "text";
};

function Field({ label, value, onEdit, placeholder, icon: Icon, full, multiline, limit = 100, type = "text" }: FieldProps) {
  const props = { value, placeholder, maxLength: limit, autoComplete: "off", spellCheck: false };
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
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  function field(key: "firstName" | "lastName" | "role" | "email" | "phone" | "location" | "website" | "summary") {
    return { value: data[key], onEdit: (text: string) => change({ [key]: text }, key) };
  }
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    setLoading(true);
    try { change({ photo: await preparePhoto(file) }); }
    catch (err) { setError(err instanceof Error && err.message.startsWith("ใช้รูป") ? err.message : "เปิดรูปนี้ไม่ได้ ลองใช้รูปอื่นอีกครั้ง"); }
    finally { setLoading(false); }
  }
  return <>
    <div className="photo-row">
      <button className="avatar" onClick={() => input.current?.click()} aria-label="เลือกรูปโปรไฟล์" disabled={loading}>
        {data.photo ? <Image src={data.photo} width={82} height={82} loading="eager" alt="รูปโปรไฟล์" /> : <UserRound size={36} />}
        <span><Camera size={14} strokeWidth={2.2} /></span>
      </button>
      <input type="file" ref={input} hidden accept="image/jpeg,image/png,image/webp" onChange={event => {
        void upload(event.target.files?.[0]); event.target.value = "";
      }} />
      <div>
        <div className="photo-actions">
          <button className="secondary upload" onClick={() => input.current?.click()} disabled={loading}>
            <Upload size={16}/>{loading ? "กำลังโหลด…" : "อัปโหลดรูปภาพ"}
          </button>
          {data.photo && <button className="icon-button danger" title="ลบรูปภาพ" aria-label="ลบรูปภาพ" disabled={loading}
            onClick={() => { setError(""); change({ photo: "" }); }}><Trash2 size={18}/></button>}
        </div>
        <p className={error ? "error" : "hint"} aria-live="polite">{error || "JPG, PNG หรือ WEBP ไม่เกิน 5 MB"}</p>
      </div>
    </div>
    <div className="form-grid">
      <Field label="ชื่อ" {...field("firstName")} placeholder="ชื่อจริง" limit={50} />
      <Field label="นามสกุล" {...field("lastName")} placeholder="นามสกุล" limit={50} />
      <Field label="ตำแหน่งงาน" {...field("role")} placeholder="เช่น Product Designer" full />
      <Field label="อีเมล" {...field("email")} icon={Mail} type="email" placeholder="name@example.com" />
      <Field label="เบอร์โทรศัพท์" {...field("phone")} icon={Phone} type="tel" placeholder="08X XXX XXXX" limit={40} />
      <Field label="ที่อยู่" {...field("location")} icon={MapPin} placeholder="เมือง, ประเทศ" />
      <Field label="เว็บไซต์" {...field("website")} icon={Globe} placeholder="ลิงก์พอร์ตโฟลิโอ" />
      <Field label="เกี่ยวกับฉัน" {...field("summary")} full multiline limit={500} placeholder="เล่าประสบการณ์ จุดเด่น และเป้าหมายของคุณสั้น ๆ" />
    </div>
  </>;
}

function Entries({ data, change, section }: EditProps & { section: "work" | "education" }) {
  const rows = data[section], work = section === "work";
  function update(next: Entry[], key?: string) { change({ [section]: next }, key); }
  function move(i: number, to: number) {
    const next = rows.slice();
    next.splice(to, 0, ...next.splice(i, 1));
    update(next);
  }
  return <div className="entries">
    {rows.map((row, i) => {
      function field(key: keyof Omit<Entry, "id">) {
        return { value: row[key], onEdit: (text: string) => update(rows.map(item =>
          item.id === row.id ? { ...item, [key]: text } : item), row.id + key) };
      }
      return <div className="entry" key={row.id}>
        <div className="entry-head">
          <strong>{row.title || (work ? "ประสบการณ์ใหม่" : "การศึกษาใหม่")}</strong>
          <button className="icon-button" disabled={i === 0} aria-label="เลื่อนขึ้น" title="เลื่อนขึ้น" onClick={() => move(i, i - 1)}><ChevronUp size={17}/></button>
          <button className="icon-button" disabled={i === rows.length - 1} aria-label="เลื่อนลง" title="เลื่อนลง" onClick={() => move(i, i + 1)}><ChevronDown size={17}/></button>
          <button className="icon-button danger" aria-label="ลบรายการ" title="ลบรายการ" onClick={() => update(rows.filter(item => item.id !== row.id))}><Trash2 size={16}/></button>
        </div>
        <div className="form-grid">
          <Field label={work ? "ตำแหน่งงาน" : "วุฒิการศึกษา / สาขา"} {...field("title")} full />
          <Field label={work ? "บริษัท" : "สถาบัน"} {...field("organization")} />
          <Field label="ช่วงเวลา" {...field("period")} placeholder="2020 – 2024" limit={45} />
          <Field label={work ? "ผลงานและหน้าที่" : "รายละเอียดเพิ่มเติม"} multiline full limit={1600}
            placeholder="พิมพ์หนึ่งรายการต่อบรรทัด" {...field("detail")} />
        </div>
      </div>;
    })}
    <button className="add-entry" onClick={() => update([...rows, {
      id: crypto.randomUUID(), title: "", organization: "", period: "", detail: "",
    }])}><Plus size={18}/>{work ? "เพิ่มประสบการณ์ทำงาน" : "เพิ่มการศึกษา"}</button>
  </div>;
}

const sections: [Section, string, LucideIcon][] = [
  ["profile", "ข้อมูลส่วนตัว", UserRound], ["work", "ประสบการณ์ทำงาน", BriefcaseBusiness],
  ["education", "การศึกษา", GraduationCap], ["skills", "ทักษะ", Award], ["languages", "ภาษา", Languages],
];

export function Content({ data, change, reset }: EditProps & { reset: (action: "blank" | "example") => void }) {
  const [opened, setOpened] = useState<Section[]>(["profile"]);
  const showingSample = [example, thaiExample].some(sample =>
    data.firstName === sample.firstName && data.lastName === sample.lastName &&
    data.email === sample.email && data.work[0]?.id === sample.work[0].id);
  return <div className="content-tab">
    {sections.map(([key, title, Icon]) => {
      const open = opened.includes(key);
      const count = key === "profile" ? 0 : key === "skills" || key === "languages" ? contentLists(data[key]).length : data[key].length;
      return <section key={key} className="form-section">
        <div className="section-heading"><h2><button className="section-button" aria-expanded={open}
          onClick={() => setOpened(open ? opened.filter(id => id !== key) : [...opened, key])}>
          <span className="section-icon"><Icon size={20} /></span>{title}
          {count > 0 && <span className="count">{count}</span>}
          <ChevronDown size={19} className={open ? "up" : ""}/>
        </button></h2>
        {key === "profile" && showingSample && <button className="start-blank" onClick={() => reset("blank")}>
          <FilePlus2 size={15}/>เริ่มจากหน้าว่าง
        </button>}</div>
        {open && <div className="section-body">
          {key === "profile" ? <Profile data={data} change={change} />
            : key === "work" || key === "education" ? <Entries section={key} data={data} change={change} />
            : <><Field label={key === "skills" ? "ทักษะของคุณ" : "ภาษาและระดับความชำนาญ"} full multiline limit={800} value={data[key]}
              placeholder={key === "skills" ? "Figma, Photoshop, UX Research" : "ไทย (ภาษาแม่), อังกฤษ (ดี)"}
              onEdit={text => change({ [key]: text }, key)} />
              <p className="hint">คั่นแต่ละรายการด้วยเครื่องหมายจุลภาคหรือขึ้นบรรทัดใหม่</p></>}
        </div>}
      </section>;
    })}
    <div className="reset-actions">
      <button className="secondary" onClick={() => reset("blank")}><FilePlus2 size={16}/>เริ่มใหม่</button>
      <button className="text-button" onClick={() => reset("example")}><RotateCcw size={15}/>ใช้ข้อมูลตัวอย่าง</button>
    </div>
    <p className="privacy">บันทึกอัตโนมัติเฉพาะในเบราว์เซอร์นี้</p>
  </div>;
}

export function Swatches({ data, change }: EditProps) {
  return <div className="swatches" role="group" aria-label="สีเรซูเม่">
    {colors.map(([name, hex]) => <button key={hex} className="swatch" style={{ backgroundColor: hex, color: hex }}
      aria-label={`สี${name}`} title={`สี${name}`} aria-pressed={data.accent === hex} onClick={() => change({ accent: hex })}>
      {data.accent === hex && <Check size={13} color="#fff" strokeWidth={3}/>}
    </button>)}
    <label className="custom-swatch" title="เลือกสีเอง">
      <Plus size={14}/><input type="color" value={data.accent} aria-label="เลือกสีเอง" onChange={e => change({ accent: e.target.value }, "accent")} />
    </label>
  </div>;
}

export function Templates({ data, change, measure }: EditProps & { measure: Measure }) {
  return <div className="settings-tab">
    <h2>เลือกเทมเพลต</h2>
    <div className="template-grid">
      {(["Modern", "Classic", "Minimal"] as Template[]).map(template => {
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

export function Settings({ data, change }: EditProps) {
  return <div className="settings-tab">
    <h2>ปรับแต่งเรซูเม่</h2>
    <div className="setting">
      <h3><Palette size={18}/>สีหลัก</h3>
      <Swatches data={data} change={change}/>
      <div className="color-value"><span style={{ background: data.accent }}/>{data.accent.toUpperCase()}</div>
    </div>
    {(["headingLang", "scale", "spacing"] as const).map(key => {
      const choices = key === "headingLang" ? ["en", "th"] : key === "scale" ? [0.9, 1, 1.1] : [0.72, 1, 1.25];
      const labels = key === "headingLang" ? ["English", "ไทย"] : key === "scale" ? ["เล็ก", "กลาง", "ใหญ่"] : ["กระชับ", "ปกติ", "โปร่ง"];
      return <div className="setting" key={key}>
        <h3>{{ headingLang: "ภาษาของหัวข้อ", scale: "ขนาดตัวอักษรเนื้อหา", spacing: "ระยะห่างระหว่างส่วน" }[key]}</h3>
        <div className="choice-row">{choices.map((v, i) => <button key={v} aria-pressed={v === data[key]}
          onClick={() => change({ [key]: v })}>{labels[i]}</button>)}</div>
      </div>;
    })}
    <button className="text-button" onClick={() => change({ headingLang: "en", scale: 1, spacing: 1, accent: colors[0][1] })}>
      <RotateCcw size={16}/>คืนค่าการออกแบบ
    </button>
  </div>;
}
