import { useEffect, useState } from "react";
import { Check, Copy, FilePlus2, FileText, Trash2 } from "lucide-react";
import { DraftActionError, isDraftKey, savedDrafts } from "./draftLibrary";
import ToolDialog from "./ToolDialog";
import type { useDraft } from "./useDraft";

type Mode = "list" | "new" | "copy" | "delete";

export default function DraftLibraryDialog({ draft }: { draft: ReturnType<typeof useDraft> }) {
  const [mode, setMode] = useState<Mode>("list");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  function readList() {
    try { return savedDrafts(); } catch { return null; }
  }
  const [list, setList] = useState(readList);
  useEffect(() => {
    function refresh(event: StorageEvent) {
      if (event.key === null || isDraftKey(event.key)) setList(readList());
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  const current = { id: draft.id, title: draft.data.title, role: draft.data.role, template: draft.data.template };
  const rows = [current, ...(list ?? []).filter(item => item.id !== draft.id)];
  const title = { list: "เรซูเม่ของฉัน", new: "สร้างเรซูเม่ใหม่", copy: "ทำสำเนาเรซูเม่", delete: "ลบเรซูเม่ฉบับนี้" }[mode];
  function show(next: Mode) {
    setMode(next); setError("");
    setName(next === "copy" ? ("สำเนา " + current.title).slice(0, 60) : "");
  }
  async function run(action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true); setError("");
    try { await action(); }
    catch (e) {
      setError(e instanceof DraftActionError ? e.message
        : "จัดการฉบับร่างไม่สำเร็จ โปรดตรวจพื้นที่จัดเก็บของเบราว์เซอร์แล้วลองอีกครั้ง");
      setList(readList());
    } finally { setBusy(false); }
  }
  return <ToolDialog title={title} className="draft-library" close={() => { if (!busy) draft.setLibraryOpen(false); }}>
    {mode === "list" && <>
      <ul className="draft-list">
        {rows.map(item => {
          const active = item.id === draft.id;
          return <li key={item.id} className={active ? "active" : ""}>
            <button className="draft-row" aria-current={active ? "true" : undefined}
              aria-label={"เปิด " + item.title} disabled={busy}
              onClick={() => active ? draft.setLibraryOpen(false) : void run(() => draft.selectDraft(item.id))}>
              <FileText size={20} aria-hidden/>
              <span><strong>{item.title}</strong><small>{[item.role, item.template].filter(Boolean).join(" · ")}</small></span>
              {active && <Check size={18} aria-label="กำลังแก้ไข"/>}
            </button>
            {active && <button className="icon-button danger" aria-label={"ลบ " + item.title} title="ลบฉบับนี้"
              disabled={busy} onClick={() => show("delete")}><Trash2 size={17}/></button>}
          </li>;
        })}
      </ul>
      {list === null && <p className="error" role="alert">อ่านรายการเรซูเม่จากเบราว์เซอร์ไม่ได้</p>}
      <footer>
        <button className="secondary" disabled={busy} onClick={() => show("copy")}><Copy size={17}/>ทำสำเนาฉบับนี้</button>
        <button className="primary" disabled={busy} onClick={() => show("new")}><FilePlus2 size={17}/>สร้างฉบับใหม่</button>
      </footer>
    </>}
    {(mode === "new" || mode === "copy") && <form onSubmit={e => {
      e.preventDefault();
      if (name.trim()) void run(() => draft.createDraft(name.trim(), mode === "copy"));
    }}>
      <label className="field"><span className="label-row">ชื่อเรซูเม่</span><span className="input-box">
        <input autoFocus required maxLength={60} value={name} placeholder="เช่น Product Designer – บริษัทที่สมัคร"
          onFocus={e => e.currentTarget.select()} onChange={e => setName(e.target.value)}/>
      </span></label>
      <footer><button type="button" className="secondary" disabled={busy} onClick={() => show("list")}>ย้อนกลับ</button>
        <button className="primary" disabled={busy || !name.trim()}>{mode === "copy" ? "สร้างสำเนา" : "สร้างเรซูเม่"}</button></footer>
    </form>}
    {mode === "delete" && <>
      <p className="delete-info">ลบ “{current.title}” ออกจากเบราว์เซอร์นี้หรือไม่? เมื่อลบแล้วจะกู้คืนไม่ได้</p>
      <footer><button className="secondary" disabled={busy} onClick={() => show("list")}>ยกเลิก</button>
        <button className="primary remove-section" disabled={busy} onClick={() => void run(draft.removeCurrent)}>ยืนยันลบฉบับนี้</button></footer>
    </>}
    {error && <p className="error" role="alert">{error}</p>}
  </ToolDialog>;
}
