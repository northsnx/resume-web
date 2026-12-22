import { draftKey, emptyResume, hasContent, type Template } from "./resume";
import { initialDraft } from "./showcase";

// The first document keeps its existing key, including for users upgrading with a large photo.
export const firstDraftId = "original";
const prefix = "mademeresume.draft.";
export const lastOpenedKey = "mademeresume.lastOpened";
const validId = (id: string) => /^[a-z0-9-]{1,80}$/i.test(id);

export type DraftSummary = { id: string; title: string; role: string; template: Template };
export class DraftActionError extends Error {}

export function storageKey(id: string) {
  return id === firstDraftId ? draftKey : prefix + id;
}

export function isDraftKey(key: string | null) {
  return key === draftKey || !!key?.startsWith(prefix);
}

export function savedDrafts(): DraftSummary[] {
  const drafts: DraftSummary[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key || !isDraftKey(key)) continue;
    const id = key === draftKey ? firstDraftId : key.slice(prefix.length);
    if (!validId(id)) continue;
    const raw = localStorage.getItem(key);
    if (raw === null) continue;
    try {
      const draft = initialDraft(raw);
      if (id === firstDraftId && !hasContent(draft) && draft.title === emptyResume.title) continue;
      drafts.push({ id, title: draft.title, role: draft.role, template: draft.template });
    } catch { /* An unreadable record must not hide the other resumes. */ }
  }
  return drafts.sort((a, b) => a.title.localeCompare(b.title, "th"));
}

export function resolveDraftId(requested: string | null) {
  for (const id of [requested, localStorage.getItem(lastOpenedKey)]) {
    if (id && validId(id) && localStorage.getItem(storageKey(id)) !== null) return id;
  }
  return savedDrafts()[0]?.id ?? firstDraftId;
}

export function rememberDraft(id: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("draft", id);
  for (const param of ["template", "example", "lang", "library"]) url.searchParams.delete(param);
  if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  try {
    localStorage.setItem(lastOpenedKey, id);
  } catch { /* The URL still reopens this document if storage is full. */ }
}
