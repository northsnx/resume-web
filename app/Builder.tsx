"use client";

import Logo from "./Logo";
import "./editor-tools.css";
import EditorSplit from "./EditorSplit";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, Check, CloudCheck, CloudOff, Download, Eye, FilePenLine, LayoutTemplate, LoaderCircle, Maximize,
  Minus, Pencil, Plus, Redo2, SlidersHorizontal, Undo2, X,
} from "lucide-react";
import { Content, Settings, Templates } from "./Editor";
import { browserMeasure, estimatedWidth, layoutResume, WIDTH, type Measure } from "./document";
import { draftKey, emptyResume, example, hasContent, type Resume } from "./resume";
import Paper from "./Paper";
import { initialDraft, openDesign, thaiExample } from "./showcase";

const tabs = [["content", "เนื้อหา", FilePenLine], ["templates", "เทมเพลต", LayoutTemplate], ["design", "ปรับแต่ง", SlidersHorizontal]] as const;
type Tab = typeof tabs[number][0];
type History = { past: Resume[]; present: Resume; future: Resume[] };
const initial: History = { past: [], present: emptyResume, future: [] };

function useDraft() {
  const [history, setHistory] = useState(initial);
  const [status, setStatus] = useState<"waiting" | "saved" | "error" | "editing">("waiting");
  const last = useRef({ key: "", time: 0 });
  const { past, present, future } = history;

  useEffect(() => {
    try {
      const draft = initialDraft();
      const selected = openDesign(draft, window.location.search);
      setHistory({ ...initial, past: selected !== draft && hasContent(draft) ? [draft] : [], present: selected });
      setStatus(selected === draft ? "saved" : "editing");
    } catch { setStatus("error"); }
  }, []);

  useEffect(() => {
    if (status !== "editing") return;
    try {
      localStorage.setItem(draftKey, JSON.stringify(present));
      if (new URLSearchParams(window.location.search).has("template")) {
        window.history.replaceState(window.history.state, "", window.location.pathname);
      }
      setStatus("saved");
    }
    catch { setStatus("error"); }
  }, [present, status]);

  const change = useCallback((patch: Partial<Resume>, group?: string) => {
    const now = Date.now();
    const merge = !!group && group === last.current.key && now - last.current.time < 900;
    last.current = { key: group || "", time: now };
    setHistory(h => ({
      past: merge ? h.past : [...h.past.slice(-59), h.present],
      present: { ...h.present, ...patch }, future: [],
    }));
    setStatus("editing");
  }, []);

  const travel = useCallback((back: boolean) => {
    last.current = { key: "", time: 0 };
    setHistory(h => {
      if (back && h.past.length) return {
        past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future],
      };
      if (!back && h.future.length) return {
        past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1),
      };
      return h;
    });
    setStatus("editing");
  }, []);
  return { data: present, change, travel, canUndo: !!past.length, canRedo: !!future.length, status };
}

async function loadFonts() {
  await Promise.all([400, 600, 700].flatMap(weight => [
    document.fonts.load(weight + " 16px Inter", "Resume"),
    document.fonts.load(weight + " 16px 'Noto Sans Thai'", "เรซูเม่"),
  ]));
  return browserMeasure();
}

export default function Builder() {
  const { data, change, travel, canUndo, canRedo, status } = useDraft();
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
    const { template, accent, scale, spacing, headingLang } = data;
    change({ ...(reset === "blank" ? emptyResume : sample), chosenSample: reset === "example",
      template, accent, scale, spacing, headingLang });
    resetDialog.current?.close();
    editor.current?.scrollTo({ top: 0 });
    viewport.current?.scrollTo({ top: 0 });
    setZoom(null);
  }

  return <div className={`studio${preview ? " preview-mode" : ""}`}>
    <header className="app-header">
      <Logo />
      <span className="separator brand-divider"/>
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
        : <button className="doc-name" title="เปลี่ยนชื่อเอกสาร" onClick={() => { setNewName(data.title); setRenaming(true); }}>
          <span>{data.title}</span><Pencil size={15} />
        </button>}
      <div className="header-tools">
        <span className={`save-status${status === "error" ? " error" : ""}`} title="บันทึกอัตโนมัติเฉพาะในเบราว์เซอร์นี้" role="status">
          {status === "error" ? <CloudOff size={19}/> : <CloudCheck size={20}/>}
          <span>{status === "error" ? "บันทึกไม่ได้" : status === "editing" ? "กำลังบันทึก" : "บันทึกแล้ว"}</span>
        </span>
        <span className="separator history-divider"/>
        <div className="history">
          <button className="icon-button" onClick={() => travel(true)} disabled={!canUndo} title="เลิกทำ (Ctrl+Z)" aria-label="เลิกทำ"><Undo2 size={20}/></button>
          <button className="icon-button" onClick={() => travel(false)} disabled={!canRedo} title="ทำซ้ำ (Ctrl+Y)" aria-label="ทำซ้ำ"><Redo2 size={20}/></button>
        </div>
        <button className="secondary preview-toggle" onClick={togglePreview} aria-label={preview ? "กลับไปแก้ไข" : "ดูตัวอย่าง"}>
          {preview ? <ArrowLeft size={19}/> : <Eye size={19}/>}<span>{preview ? "กลับไปแก้ไข" : "ดูตัวอย่าง"}</span>
        </button>
        <button className="primary" onClick={download} disabled={busy || blank} aria-label="ดาวน์โหลด PDF"
          title={blank ? "กรอกข้อมูลก่อนดาวน์โหลด PDF" : undefined}>
          {busy ? <LoaderCircle size={18} className="spin"/> : <Download size={18}/>}
          <span className="download-text">{busy ? "กำลังสร้าง PDF" : "ดาวน์โหลด PDF"}</span><span className="short-text">PDF</span>
        </button>
      </div>
    </header>
    <EditorSplit collapsed={preview} onToggle={togglePreview}>
      <div className="editor" id="resume-editor">
        <nav className="tabs" aria-label="แก้ไขเรซูเม่">
          {tabs.map(([id, label, Icon]) => <button key={id} aria-pressed={id === tab} onClick={() => {
            setTab(id); editor.current?.scrollTo({ top: 0 });
          }}><Icon size={19} strokeWidth={1.95}/>{label}</button>)}
        </nav>
        <div className="editor-scroll" ref={editor}>
          <div hidden={tab !== "content"}>
            <Content data={data} change={change} reset={value => { setReset(value); resetDialog.current?.showModal(); }}/>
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
