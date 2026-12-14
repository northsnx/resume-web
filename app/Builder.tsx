"use client";

import Logo from "./Logo";
import "./editor-tools.css";
import EditorSplit from "./EditorSplit";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  ArrowLeft, Check, CloudCheck, CloudOff, Download, Eye, FilePenLine, FolderOpen, LayoutTemplate, LoaderCircle, Maximize,
  Minus, Pencil, Plus, Redo2, SlidersHorizontal, Undo2, X,
} from "lucide-react";
import { Content, Settings, Templates } from "./Editor";
import { browserMeasure, estimatedWidth, layoutResume, WIDTH, type Measure } from "./document";
import { emptyResume, example, hasContent, webUrl, type Resume } from "./resume";
import Paper from "./Paper";
import { thaiExample } from "./showcase";
import ToolDialog from "./ToolDialog";
import DraftLibraryDialog from "./DraftLibraryDialog";
import { useDraft } from "./useDraft";

const tabs = [["content", "เนื้อหา", FilePenLine], ["templates", "เทมเพลต", LayoutTemplate], ["design", "ปรับแต่ง", SlidersHorizontal]] as const;
type Tab = typeof tabs[number][0];
type DownloadWarning = { field: "firstName" | "email"; message: string };

function downloadWarnings(data: Resume): DownloadWarning[] {
  const warnings: DownloadWarning[] = [];
  if (!data.firstName.trim() && !data.lastName.trim()) {
    warnings.push({ field: "firstName", message: "ยังไม่ได้กรอกชื่อหรือนามสกุล" });
  }
  const email = data.email.trim();
  if (email) {
    const input = document.createElement("input");
    input.type = "email";
    input.value = email;
    if (input.validity.typeMismatch) warnings.push({ field: "email", message: "รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีเมลอีกครั้ง" });
  } else if (!data.phone.trim() && !webUrl(data.website) && !data.links.some(link => webUrl(link.url))) {
    warnings.push({ field: "email", message: "ยังไม่มีช่องทางติดต่อ เพิ่มอีเมล เบอร์โทรศัพท์ หรือเว็บไซต์" });
  }
  return warnings;
}

async function loadFonts() {
  await Promise.all([400, 600, 700].flatMap(weight => [
    document.fonts.load(weight + " 16px Inter", "Resume"),
    document.fonts.load(weight + " 16px 'Noto Sans Thai'", "เรซูเม่"),
  ]));
  return browserMeasure();
}

export default function Builder() {
  const draft = useDraft();
  return <DraftEditor key={draft.id} draft={draft}/>;
}

function DraftEditor({ draft }: { draft: ReturnType<typeof useDraft> }) {
  const { data, change, travel, canUndo, canRedo, status, loadLatest, retry } = draft;
  const [warnings, setWarnings] = useState<DownloadWarning[]>([]);
  const [profileOpen, setProfileOpen] = useState(true);
  const [tab, setTab] = useState<Tab>("content");
  const [preview, setPreview] = useState(false);
  const [zoom, setZoom] = useState<number | null>(null);
  const [fit, setFit] = useState(82);
  const [measure, setMeasure] = useState<Measure>(() => estimatedWidth);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reset, setReset] = useState<"blank" | "example" | null>(null);
  const resetDialog = useRef<HTMLDialogElement>(null);
  const editor = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const currentZoom = zoom ?? fit;
  const blank = !hasContent(data, true);
  const pages = useMemo(() => layoutResume(data, measure), [data, measure]);

  useEffect(() => {
    let active = true;
    loadFonts().then(fn => { if (active) setMeasure(() => fn); }).catch(() => {
      if (active) setMeasure(() => browserMeasure());
    });
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      if (width) setFit(Math.max(20, Math.floor(Math.min(width, preview ? WIDTH : 690) / WIDTH * 100)));
    });
    if (viewport.current) observer.observe(viewport.current);
    return () => { active = false; observer.disconnect(); };
  }, [preview]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (e.key === "Escape" && preview) { setPreview(false); setZoom(null); }
      if (!(e.ctrlKey || e.metaKey) || e.altKey || reset || renaming || e.isComposing) return;
      const key = e.key.toLowerCase();
      if (key !== "z" && key !== "y") return;
      e.preventDefault();
      const back = key === "z" && !e.shiftKey;
      if (back ? canUndo : canRedo) travel(back);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [preview, reset, renaming, travel, canUndo, canRedo]);

  function togglePreview() { setPreview(v => !v); setZoom(null); }
  function reviewDownload() {
    const issues = downloadWarnings(data);
    if (issues.length) setWarnings(issues);
    else void download();
  }
  function editWarning() {
    const { field } = warnings[0];
    flushSync(() => {
      setWarnings([]); setTab("content"); setProfileOpen(true);
      setPreview(false); setZoom(null);
    });
    editor.current?.querySelector<HTMLInputElement>(`input[name="${field}"]`)?.focus();
  }
  function finishRename() {
    const name = newName.trim() || "เรซูเม่ของฉัน";
    if (name !== data.title) change({ title: name });
    setRenaming(false);
  }
  async function download() {
    setBusy(true);
    setError("");
    try {
      const [pdf, metrics] = await Promise.all([import("./pdf"), loadFonts()]);
      await pdf.downloadPdf(data, layoutResume(data, metrics));
    } catch (err) {
      console.error("PDF export failed", err);
      setError("สร้าง PDF ไม่สำเร็จ ลองอีกครั้งหรือใช้คำสั่งพิมพ์เพื่อบันทึกเป็น PDF");
    } finally { setBusy(false); }
  }
  function confirmReset() {
    const sample = data.headingLang === "th" ? thaiExample : example;
    const { title, template, accent, scale, spacing, headingLang } = data;
    change({ ...(reset === "blank" ? emptyResume : sample), chosenSample: reset === "example",
      title, template, accent, scale, spacing, headingLang });
    resetDialog.current?.close();
    editor.current?.scrollTo({ top: 0 });
    viewport.current?.scrollTo({ top: 0 });
    setZoom(null);
  }

  return <div className={`studio${preview ? " preview-mode" : ""}`}>
    <header className="app-header">
      <Logo />
      <span className="separator brand-divider"/>
      <button className="library-toggle" aria-label="เรซูเม่ของฉัน" aria-haspopup="dialog" title="เรซูเม่ของฉัน"
        onClick={() => draft.setLibraryOpen(true)}><FolderOpen size={19}/><span>ทุกฉบับ</span></button>
      {renaming ?
        <div className="rename">
          <input autoFocus aria-label="ชื่อเอกสาร" maxLength={60} value={newName} onChange={e => setNewName(e.target.value)}
            onFocus={e => e.currentTarget.select()} onBlur={finishRename}
            onKeyDown={e => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Enter") finishRename();
              if (e.key === "Escape") { e.stopPropagation(); setRenaming(false); }
            }} />
          <button aria-label="บันทึกชื่อ" onMouseDown={e => e.preventDefault()} onClick={finishRename}><Check size={16}/></button>
        </div>
        : <button className="doc-name" title="เปลี่ยนชื่อเอกสาร" aria-label={"เปลี่ยนชื่อเอกสาร " + data.title}
          onClick={() => { setNewName(data.title); setRenaming(true); }}>
          <span>{data.title}</span><Pencil size={15} />
        </button>}
      <div className="header-tools">
        <span className="save-status" hidden={status === "error" || status === "conflict"} title="บันทึกอัตโนมัติเฉพาะในเบราว์เซอร์นี้" role="status">
          <CloudCheck size={20}/>
          <span>{status === "waiting" ? "กำลังเปิดฉบับร่าง" : status === "editing" ? "กำลังบันทึก" : "บันทึกแล้ว"}</span>
        </span>
        <span className="separator history-divider"/>
        <div className="history">
          <button className="icon-button" onClick={() => travel(true)} disabled={!canUndo} title="เลิกทำ (Ctrl+Z)" aria-label="เลิกทำ"><Undo2 size={20}/></button>
          <button className="icon-button" onClick={() => travel(false)} disabled={!canRedo} title="ทำซ้ำ (Ctrl+Y)" aria-label="ทำซ้ำ"><Redo2 size={20}/></button>
        </div>
        <button className="secondary preview-toggle" onClick={togglePreview} aria-label={preview ? "กลับไปแก้ไข" : "ดูตัวอย่าง"}>
          {preview ? <ArrowLeft size={19}/> : <Eye size={19}/>}<span>{preview ? "กลับไปแก้ไข" : "ดูตัวอย่าง"}</span>
        </button>
        <button className="primary" onClick={reviewDownload} disabled={busy || blank} aria-label="ดาวน์โหลด PDF"
          title={blank ? "กรอกข้อมูลก่อนดาวน์โหลด PDF" : undefined}>
          {busy ? <LoaderCircle size={18} className="spin"/> : <Download size={18}/>}
          <span className="download-text">{busy ? "กำลังสร้าง PDF" : "ดาวน์โหลด PDF"}</span><span className="short-text">PDF</span>
        </button>
      </div>
    </header>
    {(status === "conflict" || status === "error") && <aside className="draft-notice">
      <CloudOff size={20} aria-hidden/>
      <p role="alert">{status === "conflict"
        ? "ฉบับร่างเปลี่ยนในอีกแท็บแล้ว แท็บนี้หยุดบันทึกชั่วคราว คุณยังดาวน์โหลด PDF ของแท็บนี้ได้"
        : "บันทึกฉบับร่างไม่ได้ ข้อมูลที่แก้อาจหายเมื่อปิดแท็บ โปรดดาวน์โหลด PDF หรือลองบันทึกอีกครั้ง"}</p>
      <button onClick={status === "conflict" ? loadLatest : retry}>
        {status === "conflict" ? "เปิดฉบับล่าสุด" : "ลองอีกครั้ง"}
      </button>
    </aside>}
    <EditorSplit collapsed={preview} onToggle={togglePreview}>
      <div className="editor" id="resume-editor">
        <nav className="tabs" aria-label="แก้ไขเรซูเม่">
          {tabs.map(([id, label, Icon]) => <button key={id} aria-pressed={id === tab} onClick={() => {
            setTab(id); editor.current?.scrollTo({ top: 0 });
          }}><Icon size={19} strokeWidth={1.95}/>{label}</button>)}
        </nav>
        <div className="editor-scroll" ref={editor}>
          <div hidden={tab !== "content"}>
            <Content data={data} change={change} profileOpen={profileOpen} setProfileOpen={setProfileOpen}
              reset={value => { setReset(value); resetDialog.current?.showModal(); }}/>
          </div>
          {tab === "templates" && <Templates data={data} change={change} measure={measure} />}
          {tab === "design" && <Settings data={data} change={change} />}
        </div>
      </div>
      <section className="preview" aria-label="ตัวอย่างเรซูเม่">
        <div className="preview-bar">
          <div className="preview-inner">
            <div className="zoom-tools">
              <div className="zoom">
                <button aria-label="ซูมออก" title="ซูมออก" disabled={currentZoom <= 25} onClick={() => setZoom(Math.max(25, currentZoom - 10))}><Minus size={16}/></button>
                <button className="percentage" title="ปรับให้พอดีกับความกว้าง" onClick={() => setZoom(null)}>{currentZoom}%</button>
                <button aria-label="ซูมเข้า" title="ซูมเข้า" disabled={currentZoom >= 160} onClick={() => setZoom(Math.min(160, currentZoom + 10))}><Plus size={16}/></button>
              </div>
              <button className="fit" title="แสดงเต็มหน้า A4" aria-label="แสดงเต็มหน้า A4" onClick={() => {
                const height = viewport.current?.clientHeight ?? 800;
                setZoom(Math.min(fit, Math.floor((height - 32) / 11.23)));
                viewport.current?.scrollTo({ top: 0, left: 0 });
              }}><Maximize size={17}/></button>
            </div>
          </div>
        </div>
        <div className="viewport" ref={viewport}>
          <div className="sheets" style={{ width: WIDTH * currentZoom / 100 }}>
            {pages.map((page, index) => <div key={index} className="sheet">
              <Paper page={page} photo={data.photo} index={index} interactive/>
              {blank && <div className="empty-preview">
                <FilePenLine size={30} strokeWidth={1.6}/>
                <p>ข้อมูลที่กรอกจะแสดงที่นี่</p>
              </div>}
              <p className="page-number">A4 &nbsp;·&nbsp; หน้า {index + 1} / {pages.length}</p>
            </div>)}
          </div>
        </div>
      </section>
    </EditorSplit>
    {draft.libraryOpen && <DraftLibraryDialog draft={draft}/>}
    {!!warnings.length && <ToolDialog title="ตรวจข้อมูลก่อนดาวน์โหลด" close={() => setWarnings([])}>
      <ul className="download-warnings">{warnings.map(w => <li key={w.message}>{w.message}</li>)}</ul>
      <footer>
        <button className="secondary" onClick={() => { setWarnings([]); void download(); }}>ดาวน์โหลดต่อ</button>
        <button className="primary" onClick={editWarning}>กลับไปแก้ไข</button>
      </footer>
    </ToolDialog>}
    {error && <div className="toast" role="alert">{error}
      <button onClick={() => window.print()}>พิมพ์</button><button aria-label="ปิด" onClick={() => setError("")}><X size={17}/></button>
    </div>}
    <dialog ref={resetDialog} onClose={() => setReset(null)} aria-labelledby="confirm-title">
      <h2 id="confirm-title">{reset === "blank" ? "เริ่มเรซูเม่ใหม่" : "ใช้ข้อมูลตัวอย่าง"}</h2>
      <p>ข้อมูลปัจจุบันจะถูกแทนที่ คุณสามารถกดเลิกทำเพื่อย้อนกลับได้ก่อนปิดหน้านี้</p>
      <div><button className="secondary" onClick={() => resetDialog.current?.close()}>ยกเลิก</button>
        <button className="primary" onClick={confirmReset}>{reset === "blank" ? "เริ่มใหม่" : "ใช้ข้อมูลตัวอย่าง"}</button></div>
    </dialog>
  </div>;
}
