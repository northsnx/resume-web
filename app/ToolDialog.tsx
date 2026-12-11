import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export default function ToolDialog({ title, children, close, className = "" }: {
  title: string; children: ReactNode; close: () => void; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const label = useId();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={"tool-dialog " + className} aria-labelledby={label}
    onCancel={e => { e.preventDefault(); close(); }}
    onClick={e => { if (e.target === ref.current) close(); }}>
    <div className="tool-frame">
      <header><h2 id={label}>{title}</h2><button type="button" className="icon-button" onClick={close} aria-label="ปิด"><X size={20}/></button></header>
      {children}
    </div>
  </dialog>;
}
