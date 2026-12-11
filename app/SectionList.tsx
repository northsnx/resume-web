import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  ArrowDown, ArrowUp, Award, BadgeCheck, BookOpenCheck, BriefcaseBusiness, Check, ChevronDown,
  Ellipsis, Eye, EyeOff, FilePlus2, FolderKanban, GraduationCap, GripVertical, HeartHandshake,
  Languages, Plus, Trash2, Trophy, type LucideIcon,
} from "lucide-react";
import {
  contentLists, entriesFor, extraKinds, hasEntry, headings, isExtra, newEntry, newId,
  type ExtraKind, type Resume, type ResumeSection, type SectionKind,
} from "./resume";
import ToolDialog from "./ToolDialog";

const icons: Record<SectionKind, LucideIcon> = {
  work: BriefcaseBusiness, education: GraduationCap, skills: Award, languages: Languages,
  projects: FolderKanban, certifications: BadgeCheck, awards: Trophy, volunteering: HeartHandshake,
  courses: BookOpenCheck, custom: FilePlus2,
};
const examples: Record<ExtraKind, string> = {
  projects: "ผลงาน บทบาท และเทคโนโลยีที่ใช้",
  certifications: "ชื่อใบรับรองและลิงก์ตรวจสอบ",
  awards: "รางวัล ทุนการศึกษา หรือการแข่งขัน",
  volunteering: "ชมรม งานอาสา และบทบาทผู้นำ",
  courses: "การอบรมและทักษะที่ได้เรียนรู้",
  custom: "ตั้งชื่อและใส่เนื้อหาของคุณเอง",
};
const label = (s: ResumeSection) => s.title.trim() || headings.th[s.kind];
type Sections = ResumeSection[];

function AddSection({ sections, add, close }: {
  sections: Sections; add: (kind: ExtraKind, name: string) => void; close: () => void;
}) {
  const [custom, setCustom] = useState(false);
  const [name, setName] = useState("");
  return <ToolDialog title={custom ? "กำหนดหัวข้อเอง" : "เพิ่มหัวข้อ"} close={close} className="add-dialog">
    {custom ? <form onSubmit={e => { e.preventDefault(); if (name.trim()) add("custom", name.trim()); }}>
      <label className="field"><span className="label-row">ชื่อหัวข้อ</span>
        <span className="input-box"><input autoFocus value={name} maxLength={60} onChange={e => setName(e.target.value)}
          placeholder="เช่น ผลงานวิจัย" /></span>
      </label>
      <footer><button type="button" className="secondary" onClick={() => setCustom(false)}>ย้อนกลับ</button>
        <button className="primary" disabled={!name.trim()}><Plus size={17}/>เพิ่มหัวข้อ</button></footer>
    </form> : <div className="section-choices">
      {extraKinds.map(kind => {
        const Icon = icons[kind];
        const exists = kind !== "custom" && sections.some(item => item.kind === kind);
        return <button key={kind} disabled={exists} aria-label={headings.th[kind]}
          onClick={() => kind === "custom" ? setCustom(true) : add(kind, "")}>
          <span className="section-icon"><Icon size={20}/></span>
          <span><strong>{headings.th[kind]}</strong><small>{exists ? "เพิ่มแล้ว" : examples[kind]}</small></span>
          {exists ? <Check size={18}/> : <Plus size={18}/>}
        </button>;
      })}
    </div>}
  </ToolDialog>;
}

function EditSection({ item, index, count, save, remove, close }: {
  item: ResumeSection; index: number; count: number; save: (item: ResumeSection, position: number) => void;
  remove: () => void; close: () => void;
}) {
  const [name, setName] = useState(item.title);
  const [hidden, setHidden] = useState(item.hidden);
  const [position, setPosition] = useState(index);
  const [deleting, setDeleting] = useState(false);
  return <ToolDialog title={deleting ? "ลบหัวข้อนี้ไหม" : "จัดการหัวข้อ"} close={close}>
    {deleting ? <>
      <p className="delete-info">ข้อมูลทั้งหมดในหัวข้อ “{label(item)}” จะถูกลบ คุณกดเลิกทำได้ก่อนปิดหน้า</p>
      <footer><button className="secondary" onClick={() => setDeleting(false)}>ยกเลิก</button>
        <button className="primary remove-section" onClick={remove}>ยืนยันลบหัวข้อ</button></footer>
    </> : <form onSubmit={e => { e.preventDefault(); save({ ...item, title: name.trim(), hidden }, position); }}>
      <label className="field"><span className="label-row">ชื่อหัวข้อ</span>
        <span className="input-box"><input value={name} maxLength={60} placeholder={headings.th[item.kind]}
          onChange={e => setName(e.target.value)} /></span>
      </label>
      {!name.trim() && item.kind !== "custom" && <p className="hint">เว้นว่างเพื่อใช้ชื่อเริ่มต้นตามภาษาของเรซูเม่</p>}
      <div className="section-option"><span>ลำดับหัวข้อ</span><div className="position-buttons">
        <button type="button" className="icon-button" aria-label="ย้ายหัวข้อขึ้น" disabled={position === 0} onClick={() => setPosition(position - 1)}><ArrowUp size={17}/></button>
        <output>{position + 1} / {count}</output>
        <button type="button" className="icon-button" aria-label="ย้ายหัวข้อลง" disabled={position === count - 1} onClick={() => setPosition(position + 1)}><ArrowDown size={17}/></button>
      </div></div>
      <button type="button" role="switch" className="section-option visibility-switch" aria-checked={!hidden}
        onClick={() => setHidden(!hidden)}>
        <span>{hidden ? <EyeOff size={17}/> : <Eye size={17}/>}แสดงในเรซูเม่</span><i/>
      </button>
      <footer>
        {isExtra(item.kind) && <button type="button" className="delete-link" onClick={() => setDeleting(true)}><Trash2 size={16}/>ลบหัวข้อ</button>}
        <button type="button" className="secondary" onClick={close}>ยกเลิก</button>
        <button className="primary" disabled={item.kind === "custom" && !name.trim()}>บันทึก</button>
      </footer>
    </form>}
  </ToolDialog>;
}

function reordered(items: Sections, from: number, to: number) {
  const next = items.slice();
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

type Drag = { id: number; from: number; y: number; start: number; frame: number };

export default function SectionList({ data, change, children }: {
  data: Resume; change: (patch: Partial<Resume>) => void; children: (section: ResumeSection) => ReactNode;
}) {
  const { sections } = data;
  const [opened, setOpened] = useState<string[]>([]);
  const [dialog, setDialog] = useState<string | null>(null);
  const [target, setTarget] = useState<{ from: number; to: number } | null>(null);
  const drag = useRef<Drag | null>(null);
  const headers = useRef(new Map<string, HTMLDivElement>());
  const lastAdded = useRef("");
  const editing = sections.find(item => item.id === dialog);
  const close = () => setDialog(null);

  useEffect(() => {
    if (!lastAdded.current) return;
    headers.current.get(lastAdded.current)?.scrollIntoView({ block: "start" });
    lastAdded.current = "";
  }, [sections]);
  useEffect(() => () => { if (drag.current) cancelAnimationFrame(drag.current.frame); }, []);

  function add(kind: ExtraKind, title: string) {
    const id = newId();
    change({ sections: [...sections, { kind, id, title, hidden: false, entries: [newEntry()] }] });
    lastAdded.current = id;
    setOpened(prev => [...prev, id]);
    close();
  }
  function move(from: number, to: number) {
    if (to < 0 || to >= sections.length || from === to) return;
    change({ sections: reordered(sections, from, to) });
  }
  function dropIndex(from: number, y: number) {
    let to = 0;
    for (const [index, item] of sections.entries()) {
      const r = headers.current.get(item.id)?.getBoundingClientRect();
      if (r && index !== from && y > r.top + r.height / 2) to++;
    }
    return to;
  }
  function startDrag(event: PointerEvent<HTMLButtonElement>, from: number) {
    if (!event.isPrimary || event.button !== 0) return;
    const scroll = event.currentTarget.closest(".editor-scroll");
    if (!scroll || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const state: Drag = { id: event.pointerId, from, y: event.clientY, start: event.clientY, frame: 0 };
    drag.current = state;
    function frame() {
      if (drag.current !== state) return;
      if (Math.abs(state.y - state.start) >= 4) {
        const bounds = scroll!.getBoundingClientRect();
        if (state.y < bounds.top + 42) scroll!.scrollTop -= 10;
        if (state.y > bounds.bottom - 42) scroll!.scrollTop += 10;
        const to = dropIndex(from, state.y);
        setTarget(prev => prev?.from === from && prev.to === to ? prev : { from, to });
      }
      state.frame = requestAnimationFrame(frame);
    }
    frame();
  }
  function finish(event?: PointerEvent<HTMLButtonElement>) {
    const current = drag.current;
    if (!current) return;
    cancelAnimationFrame(current.frame);
    drag.current = null;
    setTarget(null);
    if (event && Math.abs(event.clientY - current.start) >= 4) move(current.from, dropIndex(current.from, event.clientY));
  }
  return <>
    {sections.map((item, index) => {
      const { kind, id } = item;
      const open = opened.includes(id);
      const Icon = icons[kind];
      const count = kind === "skills" || kind === "languages" ? contentLists(data[kind]).length
        : entriesFor(data, item).filter(hasEntry).length;
      const dragStyle = !target ? "" : target.from === index ? " grabbed"
        : target.to === index ? (index < target.from ? " drop-above" : " drop-below") : "";
      return <section key={id} className={"form-section sortable" + dragStyle}>
        <div className="section-heading" ref={el => { if (el) headers.current.set(id, el); else headers.current.delete(id); }}>
          <h2><button className="section-button" aria-expanded={open}
            onClick={() => setOpened(open ? opened.filter(k => k !== id) : [...opened, id])}>
            <span className="section-icon"><Icon size={20}/></span>
            <span className="section-name">{label(item)}</span>
            {item.hidden && <EyeOff size={16} aria-label="ซ่อนอยู่"/>}
            {count > 0 && <span className="count">{count}</span>}
            <ChevronDown size={19} className={open ? "up" : ""}/>
          </button></h2>
          <div className="block-actions">
            <button className="icon-button grip" aria-label={"ย้ายหัวข้อ " + label(item)} title="ลากเพื่อเรียงหัวข้อ หรือใช้ปุ่มลูกศรขึ้นลง"
              onPointerDown={e => startDrag(e, index)} onPointerMove={e => { if (drag.current?.id === e.pointerId) drag.current.y = e.clientY; }}
              onPointerUp={finish} onLostPointerCapture={() => finish()}
              onKeyDown={e => {
                if (e.key === "Escape") finish();
                if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                e.preventDefault();
                move(index, index + (e.key === "ArrowUp" ? -1 : 1));
              }}><GripVertical size={17}/></button>
            <button className="icon-button" aria-label={"จัดการหัวข้อ " + label(item)} title="แก้ชื่อ จัดลำดับ หรือซ่อนหัวข้อ"
              onClick={() => setDialog(id)}><Ellipsis size={19}/></button>
          </div>
        </div>
        {open && <div className="section-body">
          {item.hidden && <button className="hidden-notice" onClick={() => change({ sections: sections.map(s => s.id === id ? { ...s, hidden: false } : s) })}>
            <EyeOff size={16}/>ซ่อนจากเรซูเม่อยู่ <strong>แสดงอีกครั้ง</strong>
          </button>}
          {children(item)}
        </div>}
      </section>;
    })}
    <button className="add-entry new-section" onClick={() => setDialog("add")}><Plus size={18}/>เพิ่มหัวข้อ</button>
    {dialog === "add" && <AddSection sections={sections} close={close} add={add}/>}
    {editing && <EditSection item={editing} index={sections.indexOf(editing)} count={sections.length} close={close}
      save={(replacement, position) => {
        const rows = sections.map(s => s.id === replacement.id ? replacement : s);
        change({ sections: reordered(rows, sections.indexOf(editing), position) });
        close();
      }}
      remove={() => { change({ sections: sections.filter(s => s.id !== editing.id) }); close(); }}/>}
  </>;
}
