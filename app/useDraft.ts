import { useState, useSyncExternalStore } from "react";
import { draftKey, emptyResume, hasContent, newId, type Resume } from "./resume";
import { initialDraft, openDesign } from "./showcase";
import { exampleResume, examples } from "./examples/examples";
import { DraftActionError, firstDraftId, rememberDraft, resolveDraftId, savedDrafts, storageKey } from "./draftLibrary";

type Status = "waiting" | "saved" | "editing" | "error" | "conflict";
type Draft = { id: string; past: Resume[]; data: Resume; future: Resume[]; status: Status; libraryOpen: boolean };
const initial: Draft = { id: firstDraftId, past: [], data: emptyResume, future: [], status: "waiting", libraryOpen: false };

// Checking and replacing localStorage must be one operation across editor tabs.
async function withDraftLock(write: () => void) {
  if (navigator.locks) return navigator.locks.request(draftKey, write);
  // Web Locks are unavailable over LAN HTTP. IndexedDB serializes read/write
  // transactions on the same store. No resume data is kept in this database.
  await new Promise<void>((resolve, reject) => {
    const open = indexedDB.open("mademeresume-autosave", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("locks");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("locks", "readwrite");
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error); };
      tx.objectStore("locks").get(draftKey).onsuccess = () => {
        try { write(); } catch (error) { reject(error); tx.abort(); }
      };
    };
  });
}

function createDraftStore() {
  let state = initial;
  let base: string | null | undefined;
  let dirty = false, queued = false;
  let last = { key: "", time: 0 };
  const listeners = new Set<() => void>();
  function update(patch: Partial<Draft>) {
    state = { ...state, ...patch };
    listeners.forEach(fn => fn());
  }
  function queueSave() {
    if (queued) return;
    queued = true;
    void withDraftLock(() => {
      if (!dirty || state.status !== "editing") return;
      const id = base === undefined ? resolveDraftId(new URLSearchParams(window.location.search).get("draft")) : state.id;
      const key = storageKey(id);
      const raw = localStorage.getItem(key);
      // If the initial read failed, never replace an existing, unread draft.
      if (raw !== (base ?? null)) { update({ id, status: "conflict" }); return; }
      const next = JSON.stringify(state.data);
      localStorage.setItem(key, next);
      base = next;
      dirty = false;
      update({ id, status: "saved" });
    }).catch(() => update({ status: "error" })).finally(() => {
      queued = false;
      if (dirty && state.status === "editing") queueSave();
    });
  }
  function activate(id: string, raw: string | null, data: Resume, past: Resume[] = [], needsSave = false, libraryOpen = false) {
    base = raw;
    dirty = needsSave;
    last = { key: "", time: 0 };
    rememberDraft(id);
    update({ id, past, data, future: [], status: dirty ? "editing" : "saved", libraryOpen });
    if (dirty) queueSave();
  }
  function load(latest = false) {
    try {
      const params = new URLSearchParams(window.location.search);
      const requested = latest ? state.id : params.get("draft");
      if (!requested && params.has("example")) {
        const sample = examples.find(item => item.slug === params.get("example"));
        if (sample) {
          const data = exampleResume(sample, params.get("lang") === "en" ? "en" : "th");
          activate(newId(), null, data, [], true);
          return;
        }
      }
      const id = resolveDraftId(requested);
      const raw = localStorage.getItem(storageKey(id));
      const draft = initialDraft(raw);
      const missing = requested !== null && requested !== id;
      const data = latest || missing ? draft : openDesign(draft, window.location.search);
      const past = latest && dirty && id === state.id ? [state.data] : data !== draft && hasContent(draft) ? [draft] : [];
      activate(id, raw, data, past, data !== draft, missing || params.has("library"));
    } catch { update({ status: "error" }); }
  }
  function checkStorage() {
    try {
      if (base !== undefined && localStorage.getItem(storageKey(state.id)) !== base && state.status !== "conflict") {
        update({ status: "conflict" });
      }
    } catch { update({ status: "error" }); }
  }
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey(state.id) || event.key === null) checkStorage();
  }
  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (listeners.size === 1) {
      window.addEventListener("storage", onStorage);
      window.addEventListener("pageshow", checkStorage);
      const query = new URLSearchParams(window.location.search);
      if (state.status === "waiting" || (!dirty && (query.has("library") || query.has("template") ||
        query.get("draft") !== state.id))) load();
      else if (base !== undefined) checkStorage();
    }
    return () => {
      listeners.delete(listener);
      if (!listeners.size) {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("pageshow", checkStorage);
      }
    };
  }
  function edit(patch: Partial<Draft>) {
    dirty = true;
    const paused = state.status === "conflict" || state.status === "error";
    update({ ...patch, status: paused ? state.status : "editing" });
    if (!paused) queueSave();
  }
  function change(patch: Partial<Resume>, group?: string) {
    const now = Date.now();
    const merge = group && group === last.key && now - last.time < 900;
    last = { key: group ?? "", time: now };
    edit({ past: merge ? state.past : [...state.past.slice(-59), state.data],
      data: { ...state.data, ...patch }, future: [] });
  }
  function travel(back: boolean) {
    const { past, data, future } = state;
    last = { key: "", time: 0 };
    if (back && past.length) edit({ past: past.slice(0, -1), data: past[past.length - 1], future: [data, ...future] });
    if (!back && future.length) edit({ past: [...past, data], data: future[0], future: future.slice(1) });
  }
  function retry() {
    if (!dirty) { load(base !== undefined); return; }
    update({ status: "editing" });
    queueSave();
  }
  function requireSavedChanges() {
    if (dirty) throw new DraftActionError("ยังมีการแก้ไขที่ไม่ได้บันทึก ลองบันทึกอีกครั้งหรือทำสำเนาฉบับนี้เพื่อเก็บข้อมูลก่อน");
  }
  function selectDraft(id: string) {
    return withDraftLock(() => {
      requireSavedChanges();
      const raw = localStorage.getItem(storageKey(id));
      if (raw === null) throw new DraftActionError("ไม่พบฉบับนี้ในเบราว์เซอร์แล้ว");
      activate(id, raw, initialDraft(raw));
    });
  }
  function createDraft(title: string, copy: boolean) {
    return withDraftLock(() => {
      if (!copy) requireSavedChanges();
      const id = newId();
      const data = { ...(copy ? state.data : emptyResume), title };
      const raw = JSON.stringify(data);
      localStorage.setItem(storageKey(id), raw);
      activate(id, raw, data);
    });
  }
  function removeCurrent() {
    return withDraftLock(() => {
      requireSavedChanges();
      const key = storageKey(state.id);
      if (base === undefined || localStorage.getItem(key) !== base) {
        throw new DraftActionError("ฉบับนี้เปลี่ยนในอีกแท็บแล้ว เปิดฉบับล่าสุดก่อนลบ");
      }
      const remaining = savedDrafts().find(item => item.id !== state.id);
      const nextId = remaining?.id ?? firstDraftId;
      const raw = nextId === state.id ? null : localStorage.getItem(storageKey(nextId));
      const next = initialDraft(raw);
      localStorage.removeItem(key);
      activate(nextId, raw, next);
    });
  }
  function setLibraryOpen(libraryOpen: boolean) { update({ libraryOpen }); }
  return { subscribe, snapshot: () => state, change, travel, retry, loadLatest: () => load(true),
    selectDraft, createDraft, removeCurrent, setLibraryOpen };
}

export function useDraft() {
  const [store] = useState(createDraftStore);
  const { id, past, data, future, status, libraryOpen } = useSyncExternalStore(store.subscribe, store.snapshot, () => initial);
  return { id, data, status, libraryOpen, canUndo: !!past.length, canRedo: !!future.length,
    selectDraft: store.selectDraft, createDraft: store.createDraft, removeCurrent: store.removeCurrent, setLibraryOpen: store.setLibraryOpen,
    change: store.change, travel: store.travel, retry: store.retry, loadLatest: store.loadLatest };
}
