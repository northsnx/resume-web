"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Check, ChevronDown, Download, FilePenLine, LayoutGrid, Menu, Minus, Plus, ScanSearch, X,
} from "lucide-react";
import { browserMeasure, estimatedWidth, layoutResume, type Measure } from "./document";
import { designs, example, type Template } from "./resume";
import { thaiExample } from "./showcase";
import { isDraftKey, lastOpenedKey, savedDrafts, type DraftSummary } from "./draftLibrary";
import Logo from "./Logo";
import Paper from "./Paper";
import "./home.css";

const navigation = [
  ["templates", "เทมเพลต"], ["how-it-works", "วิธีใช้งาน"], ["examples", "ตัวอย่าง"],
  ["blog", "บล็อก"], ["faq", "คำถามที่พบบ่อย"],
] as const;

type SectionId = (typeof navigation)[number][0];
let handledDocumentEntry = false;

function scrollToSection(id: SectionId, behavior: ScrollBehavior = "auto") {
  const section = document.getElementById(id);
  section?.focus({ preventScroll: true });
  section?.scrollIntoView({ block: "start", behavior });
}

const questions = [
  ["ดาวน์โหลดเรซูเม่ฟรีจริงไหม", "ฟรีทุกเทมเพลต คุณดาวน์โหลดไฟล์ PDF ขนาด A4 ได้โดยไม่มีลายน้ำ และแก้ไขเพื่อดาวน์โหลดใหม่ได้ทุกครั้งที่ต้องการ"],
  ["ทำเรซูเม่ได้ทั้งภาษาไทยและภาษาอังกฤษไหม", "พิมพ์ข้อมูลได้ทั้งสองภาษาในเรซูเม่ฉบับเดียว เลือกภาษาของชื่อหัวข้อในแท็บ “ปรับแต่ง” ได้ตลอดเวลา ข้อความที่คุณเขียนไว้จะยังคงเป็นภาษาเดิม"],
  ["ข้อมูลและรูปภาพของฉันเก็บไว้ที่ไหน", "ข้อมูลและรูปถ่ายของแต่ละฉบับอยู่ในเบราว์เซอร์บนอุปกรณ์นี้ การสร้าง PDF ก็ทำในเบราว์เซอร์ หากใช้เครื่องสาธารณะ ให้ดาวน์โหลดไฟล์แล้วลบฉบับของคุณจาก “เรซูเม่ของฉัน” ก่อนปิดทุกแท็บ"],
  ["แยกเรซูเม่ตามตำแหน่งที่สมัครได้ไหม", "ได้ กด “เรซูเม่ของฉัน” เพื่อสร้างฉบับใหม่ หรือทำสำเนาฉบับที่กำลังแก้ไขแล้วตั้งชื่อตามตำแหน่งหรือบริษัท ครั้งถัดไปเปิดเว็บไซต์ในเบราว์เซอร์และอุปกรณ์เดิมเพื่อเลือกฉบับที่ต้องการ"],
  ["เปลี่ยนเทมเพลตหลังกรอกข้อมูลแล้วได้ไหม", "เปลี่ยนได้จากแท็บ “เทมเพลต” โดยไม่ต้องกรอกข้อมูลใหม่ จากนั้นเลือกสีและระยะห่างที่ต้องการในแท็บ “ปรับแต่ง” แล้วตรวจตัวอย่างก่อนดาวน์โหลด"],
] as const;

const steps = [
  { title: "เลือกเทมเพลต", detail: "ดูตัวอย่างภาษาไทยหรืออังกฤษ แล้วเลือกแบบที่เหมาะกับงานที่สมัคร", Icon: LayoutGrid },
  { title: "ใส่ข้อมูลของคุณ", detail: "เล่าประสบการณ์ เพิ่มทักษะ และปรับสีให้เข้ากับสไตล์ของคุณ ดูผลได้ทันทีขณะพิมพ์", Icon: FilePenLine },
  { title: "ดาวน์โหลด PDF", detail: "ตรวจตัวสะกดและการจัดหน้าครั้งสุดท้าย แล้วดาวน์โหลดไฟล์ A4 พร้อมส่งสมัครงาน", Icon: Download },
];

function Star({ className }: { className: string }) {
  return <svg viewBox="0 0 60 66" className={className} aria-hidden="true">
    <path d="M30 2C33 24 38 29 58 33C38 36 33 42 30 64C27 42 22 36 2 33C22 29 27 24 30 2Z"
      fill="#FFD14C" stroke="#142245" strokeWidth="3.2" strokeLinejoin="round" />
  </svg>;
}

function HeroArt({ measure }: { measure: Measure }) {
  const page = useMemo(() => layoutResume(example, measure)[0], [measure]);
  return <div className="hero-art" aria-hidden="true">
    <div className="hero-dots" />
    <div className="portrait-back"/>
    <div className="portrait">
      <Image src="/hero.webp" width={850} height={1275} priority alt=""/>
    </div>
    <div className="hero-paper"><Paper page={page} photo={example.photo} index={0}/></div>
    <svg className="hero-doodle" viewBox="0 0 147 90" fill="none">
      <path d="M4 53C23 8 91 5 83 35C77 57 42 58 50 34C61 1 126 15 135 72M116 62Q130 68 136 77Q137 65 144 55"
        stroke="#203053" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <Star className="star-left" /><Star className="star-small" />
    <svg className="portrait-flash" viewBox="0 0 68 67" fill="none">
      <path d="M14 7L27 31M37 3L39 25M58 10L50 29" stroke="#275AF5" strokeWidth="6.5" strokeLinecap="round"/>
    </svg>
    <div className="approved"><Check strokeWidth={3.5} /></div>
  </div>;
}

type Lang = "en" | "th";
const mobilePreviewCount = 2;
function Showcase({ measure, saved }: { measure: Measure; saved: DraftSummary | null }) {
  const [lang, setLang] = useState<Lang>("en");
  const [selected, setSelected] = useState<Template>("Modern");
  const [showAll, setShowAll] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const previews = useMemo(() => designs.map(design => {
    const sample = lang === "th" ? thaiExample : example;
    const pages = layoutResume({ ...sample, template: design.id, accent: design.accent }, measure);
    return { ...design, pages };
  }), [measure, lang]);
  function designUrl(template: Template) {
    const params = new URLSearchParams({ template, lang });
    if (saved) params.set("draft", saved.id);
    return "/builder/?" + params;
  }
  const current = previews.find(item => item.id === selected)!;
  const languages = (["en", "th"] as Lang[]).map(value => <button key={value} type="button"
    aria-pressed={lang === value} onClick={() => setLang(value)}>{value === "en" ? "English" : "ภาษาไทย"}</button>);

  useEffect(() => {
    const el = dialog.current;
    return () => { if (el?.open) el.close(); };
  }, []);

  return <section id="templates" tabIndex={-1} className="template-section home-section">
    <div className="home-width">
      <div className="gallery-head">
        <div className="gallery-title"><h2>เลือกเทมเพลตที่ใช่</h2>
          <p className={saved ? undefined : "gallery-intro"}>{saved ? `ใช้เทมเพลตกับ “${saved.title}” โดยเก็บเนื้อหาเดิมไว้` : "เริ่มจากแบบที่ชอบ แล้วปรับสีและตัวอักษรได้ตามใจ"}</p>
        </div>
        <div className="language-switch" role="group" aria-label="ภาษาตัวอย่าง">{languages}</div>
        {previews.length > mobilePreviewCount && <button type="button" className="gallery-toggle"
          aria-controls="template-gallery" aria-expanded={showAll} onClick={() => setShowAll(open => !open)}>
          {showAll ? "แสดงน้อยลง" : `ดูทั้งหมด (${previews.length})`}<ChevronDown size={16} aria-hidden="true"/>
        </button>}
      </div>
      <div className="sample-grid" id="template-gallery" data-expanded={showAll}>
        {previews.map((item, index) => <article className={`sample sample-${item.theme}`} key={item.id}
          data-extra={index >= mobilePreviewCount || undefined}>
          <button className="sample-preview" aria-label={`ดูตัวอย่าง ${item.id}`} onClick={() => {
            setSelected(item.id);
            dialog.current?.showModal();
            dialog.current?.querySelector(".dialog-pages")?.scrollTo(0, 0);
          }}>
            <div className="sample-paper"><Paper page={item.pages[0]} photo={example.photo} index={0}/></div>
            <span className="inspect"><ScanSearch size={18}/>ดูตัวอย่าง</span>
          </button>
          <div className="sample-info">
            <div><h3>{item.id}</h3><p>{item.caption}</p></div>
            <a href={designUrl(item.id)} className="select-design" aria-label={`ใช้เทมเพลต ${item.id}`}>ใช้แบบนี้</a>
          </div>
        </article>)}
      </div>
    </div>
    <dialog className="example-dialog" aria-labelledby="sample-title" ref={dialog}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="dialog-frame">
        <header><h2 id="sample-title">{current.id}</h2>
          <div className="language-switch" role="group" aria-label="ภาษาเรซูเม่">{languages}</div>
          <button className="icon-button" aria-label="ปิดตัวอย่าง" onClick={() => dialog.current?.close()}><X size={21}/></button>
        </header>
        <p className="sample-dialog-caption">{current.caption}</p>
        <div className="dialog-pages">
          {current.pages.map((page, i) => <Paper key={i} page={page} index={i} photo={example.photo}/>)}
        </div>
        <footer><a className="home-cta" href={designUrl(current.id)}><FilePenLine size={18}/>ใช้เทมเพลตนี้</a></footer>
      </div>
    </dialog>
  </section>;
}

function SectionButtons({ close }: { close?: () => void }) {
  return <>{navigation.map(([id, label]) => (
    <button key={id} type="button" aria-controls={id} onClick={() => {
      close?.();
      scrollToSection(id);
    }}>{label}</button>
  ))}</>;
}

export default function LandingPage({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<DraftSummary | null>(null);
  const [menu, setMenu] = useState(false);
  const [measure, setMeasure] = useState<Measure>(() => estimatedWidth);
  const navToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const reloadedHere = !handledDocumentEntry && entry?.type === "reload"
      && new URL(entry.name).pathname === location.pathname;
    handledDocumentEntry = true;

    function consumeSectionHash() {
      const target = navigation.find(([id]) => "#" + id === location.hash);
      if (!target) return false;
      window.history.replaceState(null, "", location.pathname + location.search);
      scrollToSection(target[0], "instant");
      return true;
    }

    if (!consumeSectionHash() && reloadedHere) window.scrollTo({ top: 0, behavior: "instant" });
    window.addEventListener("hashchange", consumeSectionHash);
    return () => window.removeEventListener("hashchange", consumeSectionHash);
  }, []);

  useEffect(() => {
    let alive = true;
    function refreshDraft(event?: Event) {
      if (event instanceof StorageEvent && event.key !== null && event.key !== lastOpenedKey && !isDraftKey(event.key)) return;
      try {
        const drafts = savedDrafts();
        const lastId = localStorage.getItem(lastOpenedKey);
        setSaved(drafts.find(item => item.id === lastId) ?? drafts[0] ?? null);
      } catch { setSaved(null); }
    }
    refreshDraft();
    window.addEventListener("pageshow", refreshDraft);
    window.addEventListener("storage", refreshDraft);
    const fonts = [400, 600, 700].flatMap(weight => [
      document.fonts.load(weight + " 16px Inter", "Resume"),
      document.fonts.load(weight + " 16px 'Noto Sans Thai'", "เรซูเม่"),
    ]);
    Promise.allSettled(fonts).then(() => { if (alive) setMeasure(() => browserMeasure()); });
    return () => {
      alive = false;
      window.removeEventListener("pageshow", refreshDraft);
      window.removeEventListener("storage", refreshDraft);
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setMenu(false); navToggle.current?.focus(); }
    };
    const dismiss = (e: PointerEvent) => {
      if (!(e.target as Element).closest(".home-nav")) setMenu(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", dismiss);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", dismiss);
    };
  }, [menu]);

  const start = saved ? "แก้ไขเรซูเม่ต่อ" : "สร้างเรซูเม่ฟรี";
  const builderUrl = saved ? "/builder/?draft=" + saved.id : "/builder/";
  return <div className="home">
    <header className="home-nav">
      <div className="home-width nav-inner">
        <Logo />
        <nav aria-label="เมนูหลัก" id="landing-nav" className={menu ? "open" : ""}>
          <SectionButtons close={() => setMenu(false)}/>
        </nav>
        <div className="nav-actions">
          <Link href={saved ? "/builder/?library=1" : "/builder/"} className="home-cta header-cta">{saved ? "เรซูเม่ของฉัน" : "เริ่มสร้างเรซูเม่"}</Link>
          <button ref={navToggle} aria-label={menu ? "ปิดเมนู" : "เปิดเมนู"} aria-controls="landing-nav" aria-expanded={menu}
            onClick={() => setMenu(!menu)} className="nav-toggle">{menu ? <X/> : <Menu/>}</button>
        </div>
      </div>
    </header>
    <main className="home-main">
      <section className="intro">
        <div className="home-width intro-inner">
          <div className="intro-copy">
            <h1>สร้างเรซูเม่<br/><span>ในแบบของคุณ
              <svg className="marker" viewBox="0 0 390 24" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 18Q162 -1 384 10M37 21Q202 7 362 14" stroke="#FFD24E" strokeLinecap="round" strokeWidth="7" fill="none"/>
              </svg>
            </span></h1>
            <p>เลือกเทมเพลต กรอกข้อมูล แล้วดาวน์โหลด PDF <br className="desktop-break"/>พร้อมสมัครงานได้ทันที ทั้งภาษาไทยและอังกฤษ</p>
            <div className="hero-actions">
              <Link href={builderUrl} className="home-cta"><FilePenLine size={21}/>{start}</Link>
              <button type="button" className="home-cta ghost" aria-controls="templates" onClick={() => scrollToSection("templates")}><LayoutGrid size={20}/>ดูเทมเพลต</button>
            </div>
            <div className="assurances">
              <span><Check size={17}/>ไม่ต้องสมัครสมาชิก</span>
              <span><Check size={17}/>ไม่มีลายน้ำ</span>
            </div>
          </div>
          <HeroArt measure={measure}/>
        </div>
      </section>

      <Showcase measure={measure} saved={saved}/>

      <section className="home-section how-section" id="how-it-works" tabIndex={-1}>
        <div className="home-width">
          <h2>ทำเรซูเม่ได้ใน 3 ขั้นตอน</h2>
          <ol className="steps">
            {steps.map(({ title, detail, Icon }) => <li key={title}>
              <div className="step-art"><Icon size={30}/></div>
              <h3>{title}</h3><p>{detail}</p>
            </li>)}
          </ol>
          <Link href={builderUrl} className="home-cta"><FilePenLine size={19}/>{start}</Link>
        </div>
      </section>

      {children}

      <section id="faq" tabIndex={-1} className="home-section faq-section">
        <div className="home-width faq-inner">
          <h2>คำถามที่พบบ่อย</h2>
          <div className="faq-list">
            {questions.map(([question, answer]) => <details key={question}>
              <summary>{question}<Plus size={21}/><Minus size={21}/></summary><p>{answer}</p>
            </details>)}
          </div>
        </div>
      </section>
    </main>
    <footer className="home-footer">
      <div className="home-width">
        <Logo />
        <nav aria-label="เมนูท้ายหน้า"><SectionButtons/></nav>
        <small>&copy; 2026 Chaokuay Me Code</small>
      </div>
    </footer>
  </div>;
}
