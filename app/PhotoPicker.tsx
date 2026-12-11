import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Camera, Check, Circle, Crop as CropIcon, Minus, Plus, RotateCcw, Square, Trash2, Upload, UserRound } from "lucide-react";
import { centerCrop, type Crop, type PhotoShape, type Resume } from "./resume";
import ToolDialog from "./ToolDialog";

type Props = { data: Resume; change: (patch: Partial<Resume>) => void };
type Photo = { source: string; shape: PhotoShape; crop: Crop };
const clamp = (value: number) => Math.max(0, Math.min(1, value));

async function prepareSource(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
    throw new Error("ใช้รูป JPG, PNG หรือ WEBP ไม่เกิน 5 MB");
  }
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.88);
  } finally { image.close(); }
}

function CropDialog({ initial, cancel, confirm }: {
  initial: Photo; cancel: () => void; confirm: (patch: Partial<Resume>) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement>();
  const [failed, setFailed] = useState(false);
  const [shape, setShape] = useState(initial.shape);
  const [crop, setCrop] = useState(initial.crop);
  const [moving, setMoving] = useState(false);
  const drag = useRef<{ id: number; x: number; y: number; crop: Crop } | null>(null);
  const w = image?.naturalWidth ?? 1, h = image?.naturalHeight ?? 1;
  const side = Math.min(w, h) / crop.zoom;

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => setImage(img);
    img.onerror = () => setFailed(true);
    img.src = initial.source;
    return () => { img.onload = img.onerror = null; };
  }, [initial.source]);

  function draw(target: HTMLCanvasElement) {
    if (!image) return;
    const ctx = target.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, (w - side) * crop.x, (h - side) * crop.y, side, side, 0, 0, target.width, target.height);
  }
  useEffect(() => { if (canvas.current) draw(canvas.current); });

  function zoomTo(value: number) {
    const zoom = Math.max(1, Math.min(4, +value.toFixed(2)));
    const next = Math.min(w, h) / zoom;
    const offset = (size: number, pos: number) =>
      size === next ? 0.5 : clamp(((size - side) * pos + (side - next) / 2) / (size - next));
    setCrop({ zoom, x: offset(w, crop.x), y: offset(h, crop.y) });
  }
  function pan(start: Crop, dx: number, dy: number) {
    setCrop({ ...start, x: w > side ? clamp(start.x - dx * side / (w - side)) : 0.5,
      y: h > side ? clamp(start.y - dy * side / (h - side)) : 0.5 });
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const width = event.currentTarget.clientWidth;
    pan(start.crop, (event.clientX - start.x) / width, (event.clientY - start.y) / width);
  }
  function save() {
    if (!image || !canvas.current) return;
    draw(canvas.current);
    confirm({ photo: canvas.current.toDataURL("image/jpeg", 0.93), photoSource: initial.source, photoShape: shape, crop });
  }

  return <ToolDialog title="ครอปรูปโปรไฟล์" className="crop-dialog" close={cancel}>
    <div className="crop-choices" role="group" aria-label="รูปทรงกรอบ">
      <button aria-pressed={shape === "circle"} onClick={() => setShape("circle")}><Circle size={17}/>วงกลม</button>
      <button aria-pressed={shape === "square"} onClick={() => setShape("square")}><Square size={17}/>สี่เหลี่ยม</button>
    </div>
    <div className="crop-area">
      <div className={`crop-window ${shape}${moving ? " moving" : ""}`}>
        <canvas width={640} height={640} ref={canvas} tabIndex={0} aria-label="เลื่อนรูปด้วยการลากหรือปุ่มลูกศร"
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, crop };
            setMoving(true);
          }}
          onPointerMove={move} onLostPointerCapture={() => { drag.current = null; setMoving(false); }}
          onKeyDown={e => {
            const step = e.shiftKey ? 0.08 : 0.02;
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
            e.preventDefault();
            pan(crop, e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0,
              e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0);
          }}/>
        <span className="crop-mask"/>
      </div>
    </div>
    <p className={failed ? "error" : "crop-hint"}>{failed ? "เปิดรูปนี้ไม่ได้ กรุณาเลือกรูปใหม่" : "ลากรูปเพื่อจัดตำแหน่ง เลื่อนแถบเพื่อซูม"}</p>
    <div className="crop-zoom">
      <button className="icon-button" aria-label="ย่อรูป" disabled={crop.zoom <= 1} onClick={() => zoomTo(crop.zoom - 0.1)}><Minus size={17}/></button>
      <input type="range" min="1" max="4" step="0.01" aria-label="ซูมรูปโปรไฟล์" value={crop.zoom} onChange={e => zoomTo(+e.target.value)}/>
      <button className="icon-button" aria-label="ขยายรูป" disabled={crop.zoom >= 4} onClick={() => zoomTo(crop.zoom + 0.1)}><Plus size={17}/></button>
      <output>{Math.round(crop.zoom * 100)}%</output>
      <button className="icon-button" title="คืนตำแหน่งเดิม" aria-label="คืนตำแหน่งเดิม" onClick={() => setCrop(centerCrop)}><RotateCcw size={17}/></button>
    </div>
    <footer><button className="secondary" onClick={cancel}>ยกเลิก</button>
      <button className="primary" disabled={!image} onClick={save}><Check size={17}/>ใช้รูปนี้</button>
    </footer>
  </ToolDialog>;
}

export default function PhotoPicker({ data, change }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<Photo | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    setLoading(true);
    try { setEditing({ source: await prepareSource(file), shape: data.photoShape, crop: centerCrop }); }
    catch (err) { setError(err instanceof Error && err.message.startsWith("ใช้รูป") ? err.message : "เปิดรูปนี้ไม่ได้ ลองใช้รูปอื่นอีกครั้ง"); }
    finally { setLoading(false); }
  }
  const edit = () => setEditing({ source: data.photoSource || data.photo, shape: data.photoShape, crop: data.crop });
  return <>
    <div className="photo-row">
      <button className={`avatar ${data.photo ? data.photoShape : ""}`} onClick={() => data.photo ? edit() : input.current?.click()}
        aria-label={data.photo ? "ปรับรูปโปรไฟล์" : "เลือกรูปโปรไฟล์"} disabled={loading}>
        {data.photo ? <Image src={data.photo} width={82} height={82} loading="eager" alt="รูปโปรไฟล์" /> : <UserRound size={36}/>}
        <span><Camera size={14} strokeWidth={2.2} /></span>
      </button>
      <input type="file" ref={input} hidden accept="image/jpeg,image/png,image/webp" onChange={event => {
        void upload(event.target.files?.[0]); event.target.value = "";
      }}/>
      <div>
        <div className="photo-actions">
          <button className="secondary upload" onClick={() => input.current?.click()} disabled={loading}>
            <Upload size={16}/>{loading ? "กำลังโหลด…" : data.photo ? "เปลี่ยนรูป" : "อัปโหลดรูปภาพ"}
          </button>
          {data.photo && <>
            <button className="icon-button crop-edit" aria-label="ครอปรูป" title="ครอปรูป" onClick={edit}><CropIcon size={17}/></button>
            <button className="icon-button danger" title="ลบรูปภาพ" aria-label="ลบรูปภาพ" disabled={loading}
              onClick={() => { setError(""); change({ photo: "", photoSource: "", photoShape: "circle", crop: centerCrop }); }}><Trash2 size={18}/></button>
          </>}
        </div>
        <p className={error ? "error" : "hint"} aria-live="polite">{error || "JPG, PNG หรือ WEBP ไม่เกิน 5 MB"}</p>
      </div>
    </div>
    {editing && <CropDialog initial={editing} cancel={() => setEditing(null)}
      confirm={patch => { change(patch); setEditing(null); setError(""); }}/>}
  </>;
}
