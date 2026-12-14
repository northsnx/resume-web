import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, GripVertical } from "lucide-react";

const widthKey = "mademeresume.editorWidth";
const minWidth = 344;
const clamp = (value: number, max: number) => Math.max(minWidth, Math.min(value, max));

type Props = {
  children: [ReactNode, ReactNode];
  collapsed: boolean;
  onToggle: () => void;
};

export default function EditorSplit({ children: [editor, preview], collapsed, onToggle }: Props) {
  const main = useRef<HTMLElement>(null);
  const drag = useRef<{ id: number; x: number; start: number } | null>(null);
  const didDrag = useRef(false);
  const [available, setAvailable] = useState(0);
  const [preferred, setPreferred] = useState<number | null>(null);
  const [moving, setMoving] = useState(false);
  const maxWidth = Math.max(minWidth, Math.min(available - 416, Math.floor(available * 0.7)));
  const original = available <= 990 ? available * .445 : Math.min(660, Math.max(476, available * .42));
  const width = clamp(preferred ?? Math.round(original), maxWidth);
  const label = collapsed ? "เปิดแถบแก้ไข" : "พับแถบแก้ไข";

  useEffect(() => {
    let firstMeasurement = true;
    const observer = new ResizeObserver(([entry]) => {
      if (firstMeasurement) {
        firstMeasurement = false;
        try {
          const saved = Number(localStorage.getItem(widthKey));
          if (Number.isFinite(saved) && saved >= minWidth) setPreferred(saved);
        } catch { /* Resizing still works when storage is unavailable. */ }
      }
      setAvailable(entry.contentRect.width);
    });
    observer.observe(main.current!);
    return () => observer.disconnect();
  }, []);

  function remember(value: number | null) {
    setPreferred(value);
    try {
      if (value === null) localStorage.removeItem(widthKey);
      else localStorage.setItem(widthKey, String(value));
    } catch { /* Keep the current session's width. */ }
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    didDrag.current = false;
    drag.current = { id: event.pointerId, x: event.clientX, start: collapsed ? 0 : width };
    // Capture on the original control so a simple press still activates the arrow button.
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId || !event.buttons) return;
    const distance = event.clientX - current.x;
    if (!didDrag.current) {
      if (Math.abs(distance) < 4 || (collapsed && distance < 0)) return;
      didDrag.current = true;
      setMoving(true);
      if (collapsed) onToggle();
    }
    setPreferred(clamp(Math.round(current.start + distance), maxWidth));
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    if (didDrag.current) {
      remember(clamp(Math.round(current.start + event.clientX - current.x), maxWidth));
    }
    setMoving(false);
  }

  function resizeKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      onToggle();
      return;
    }
    const step = event.shiftKey ? 48 : 12;
    const sizes: Record<string, number> = {
      ArrowLeft: width - step, ArrowRight: width + step, Home: minWidth, End: maxWidth,
    };
    if (!(event.key in sizes)) return;
    event.preventDefault();
    if (collapsed) onToggle();
    remember(clamp(sizes[event.key], maxWidth));
  }

  return <main ref={main} className={moving ? "resizing" : undefined}
    style={available > 800 ? { gridTemplateColumns: width + "px 0 minmax(0, 1fr)" } : undefined}>
    {editor}
    <div className="editor-divider" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={finishDrag}
      onLostPointerCapture={() => { drag.current = null; setMoving(false); }}>
      <div className="divider-track" role="separator" aria-orientation="vertical" aria-controls="resume-editor"
        aria-label="ปรับความกว้างแถบแก้ไข" tabIndex={collapsed ? -1 : 0}
        aria-valuemin={collapsed ? 0 : minWidth} aria-valuemax={maxWidth} aria-valuenow={collapsed ? 0 : width}
        aria-valuetext={collapsed ? "พับอยู่" : width + " พิกเซล"}
        title="ลากเพื่อปรับความกว้าง หรือดับเบิลคลิกเพื่อคืนขนาดเดิม"
        onKeyDown={resizeKey} onDoubleClick={() => { if (!didDrag.current) remember(null); }}/>
      <button className="divider-toggle" type="button" aria-label={label} aria-expanded={!collapsed}
        aria-controls="resume-editor" title={label + " · ลากเพื่อปรับความกว้าง"}
        onClick={event => { if (!event.detail || !didDrag.current) onToggle(); }}>
        {collapsed ? <ChevronRight size={19}/> : <ChevronLeft size={19}/>}
        <GripVertical className="divider-grip" size={15}/>
      </button>
    </div>
    {preview}
  </main>;
}
