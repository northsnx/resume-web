import { designs, emptyResume, type Entry, type Resume, type Template } from "../resume";

type SampleEntry = Omit<Entry, "id">;
type Profile = Pick<Resume, "firstName" | "lastName" | "role" | "summary" | "skills" | "languages"> & {
  education: SampleEntry;
  work?: SampleEntry;
  project?: SampleEntry;
};

export type CareerExample = {
  slug: string;
  label: string;
  description: string;
  tips: string[];
  article: string;
  template: Template;
  email: string;
  th: Profile;
  en: Profile;
};

export function exampleResume(sample: CareerExample, language: Resume["headingLang"]): Resume {
  const { work, education, project, ...profile } = sample[language];
  const design = designs.find(item => item.id === sample.template)!;
  const sections = [...emptyResume.sections];
  if (project) {
    sections.splice(work ? 1 : 0, 0, {
      id: "projects", kind: "projects", title: "", hidden: false,
      entries: [{ id: "project-1", ...project }],
    });
  }
  return {
    ...emptyResume,
    ...profile,
    title: `${profile.role} (${language.toUpperCase()})`,
    email: sample.email,
    location: language === "th" ? "กรุงเทพฯ" : "Bangkok, Thailand",
    headingLang: language,
    template: design.id,
    accent: design.accent,
    chosenSample: true,
    sections,
    work: work ? [{ id: "work-1", ...work }] : [],
    education: [{ id: "education-1", ...education }],
  };
}

export const examples: CareerExample[] = [
  {
    slug: "fresh-graduate",
    label: "เด็กจบใหม่",
    description: "ยังไม่มีประสบการณ์ทำงานก็เล่าได้ว่าเคยทำอะไร ลองดูวิธีใช้กิจกรรมในมหาวิทยาลัยสมัครงานประสานงานอีเวนต์ ทั้งภาษาไทยและอังกฤษ",
    tips: [
      "เลือกกิจกรรมที่มีหน้าที่ใกล้กับงานที่สมัคร เช่น ใช้ประสบการณ์จัดตลาดนัดแสดงวิธีประสานงานกับร้านค้า",
      "บอกว่าใครใช้สิ่งที่คุณทำต่อ เช่น ร้านค้าใช้ผังบูทและตารางขนของวางแผนเข้าพื้นที่อย่างไร",
    ],
    article: "one-project-two-roles",
    template: "Modern",
    email: "praew.s@example.com",
    th: {
      firstName: "แพรวา", lastName: "สุขใจ", role: "ผู้ประสานงานอีเวนต์",
      summary: "บัณฑิตสาขานิเทศศาสตร์ที่เคยประสานร้านค้าในงานของมหาวิทยาลัย ชอบจัดข้อมูลให้ทีมเห็นกำหนดการเดียวกัน สนใจดูแลผู้ร่วมงานตั้งแต่รับสมัครจนถึงวันจัดงาน",
      project: {
        title: "ตลาดนัดชมรมสร้างสรรค์", organization: "ทีมประสานงานร้านค้า", period: "ก.พ. 2569",
        detail: "รวบรวมความต้องการใช้ไฟฟ้าและขนาดพื้นที่ของร้านค้า 12 ร้าน แล้วจัดผังบูทร่วมกับฝ่ายสถานที่\nแบ่งรอบขนของตามทางเข้า ส่งตารางให้เจ้าของร้าน และยืนยันเวลาเข้าพื้นที่ก่อนวันงาน",
      },
      education: {
        title: "นิเทศศาสตรบัณฑิต", organization: "มหาวิทยาลัยตัวอย่าง", period: "2565 – 2569",
        detail: "เรียนด้านการสื่อสารองค์กรและการจัดกิจกรรม",
      },
      skills: "ประสานงานผู้ขาย, จัดตารางงานใน Google Sheets, ทำผังพื้นที่ด้วย Canva",
      languages: "ไทย (ภาษาแม่), อังกฤษ (สื่อสารทั่วไป)",
    },
    en: {
      firstName: "Praewa", lastName: "Sukjai", role: "Event Coordinator",
      summary: "Communication arts graduate who coordinated vendors for a university market. I enjoy keeping teams on the same schedule and want to support exhibitors from registration through event day.",
      project: {
        title: "Creative Clubs Market", organization: "Vendor Relations Team", period: "Feb 2026",
        detail: "Collected power and space requirements from 12 vendors and worked with the venue team to map out booths.\nScheduled deliveries by entrance, shared the timetable with vendors and confirmed arrival times before the event.",
      },
      education: {
        title: "B.A. in Communication Arts", organization: "Example University", period: "2022 – 2026",
        detail: "Coursework in corporate communications and event planning",
      },
      skills: "Vendor coordination, Scheduling in Google Sheets, Floor plans in Canva",
      languages: "Thai (native), English (conversational)",
    },
  },
  {
    slug: "internship",
    label: "สมัครฝึกงาน",
    description: "ดูตัวอย่างเรซูเม่ฝึกงานสายข้อมูลภาษาไทยและอังกฤษ ตั้งแต่การบอกช่วงเวลาที่พร้อมฝึก ไปจนถึงการเล่าโครงงานที่ใช้ Google Sheets",
    tips: [
      "ระบุชั้นปีและช่วงเวลาที่เริ่มฝึกได้ในย่อหน้าแรก เพื่อให้ทีมเทียบกับรอบรับนักศึกษาฝึกงานได้ทันที",
      "ในงานกลุ่ม ให้แยกส่วนที่คุณลงมือเอง ตั้งแต่วิธีเก็บข้อมูลไปจนถึงข้อสรุปที่ทีมใช้ตัดสินใจ",
    ],
    article: "first-resume-class-project",
    template: "Studio",
    email: "narin.k@example.com",
    th: {
      firstName: "นรินทร์", lastName: "กิตติภพ", role: "นักศึกษาฝึกงานด้านวิเคราะห์ข้อมูล",
      summary: "นักศึกษาสถิติชั้นปีที่ 3 สนใจใช้ข้อมูลปรับปรุงงานบริการ เคยเก็บข้อมูลภาคสนามและทำกราฟให้ทีมวางแผนลดเวลารอคิว พร้อมฝึกงานเดือนมิถุนายนถึงสิงหาคม 2570",
      project: {
        title: "วิเคราะห์เวลารอคิวในโรงอาหาร", organization: "Google Sheets", period: "ก.ย. 2569",
        detail: "จับเวลารอคิวช่วงพักเที่ยง 3 วัน ตรวจรายการซ้ำและจัดกลุ่มข้อมูลทีละ 15 นาที\nทำกราฟเปรียบเทียบเวลารอของแต่ละร้านให้ทีมใช้เลือกช่วงทดลองเปิดจุดรับอาหารเพิ่ม",
      },
      education: {
        title: "วิทยาศาสตรบัณฑิต สาขาสถิติ", organization: "มหาวิทยาลัยตัวอย่าง", period: "2567 – ปัจจุบัน",
        detail: "รายวิชาที่เกี่ยวข้อง ได้แก่ การสุ่มตัวอย่างและการจัดการฐานข้อมูล",
      },
      skills: "Google Sheets, PivotTable, SQL พื้นฐาน, การเก็บข้อมูลภาคสนาม",
      languages: "ไทย (ภาษาแม่), อังกฤษ (อ่านเอกสารวิชาการได้)",
    },
    en: {
      firstName: "Narin", lastName: "Kittiphop", role: "Data Analyst Intern",
      summary: "Third-year statistics student interested in service operations. I collected queue data and built charts to help a project team plan a shorter lunch rush. Available from June to August 2027.",
      project: {
        title: "Campus Cafeteria Queue Study", organization: "Google Sheets", period: "Sep 2026",
        detail: "Timed lunch queues over three days, removed duplicate entries and grouped observations into 15-minute intervals.\nCompared wait times across food stalls in a chart to help the team choose when to test an extra pickup counter.",
      },
      education: {
        title: "B.Sc. in Statistics", organization: "Example University", period: "2024 – Present",
        detail: "Relevant coursework in sampling methods and database management",
      },
      skills: "Google Sheets, Pivot tables, Basic SQL, Field data collection",
      languages: "Thai (native), English (academic reading)",
    },
  },
  {
    slug: "programmer",
    label: "โปรแกรมเมอร์",
    description: "ตัวอย่างเรซูเม่โปรแกรมเมอร์ภาษาไทยและอังกฤษ แสดงวิธีเล่างานพัฒนาเว็บด้วย React และ TypeScript พร้อมอธิบายวิธีวัดผลหลังแก้ปัญหา",
    tips: [
      "ผูกเทคโนโลยีกับงานที่ทำ เช่น อธิบายว่าใช้ Playwright ทดสอบขั้นตอนไหน และข้อผิดพลาดนั้นกระทบผู้ใช้อย่างไร",
      "หากใส่ตัวเลขความเร็ว ให้ระบุหน้าที่วัดและวิธีเปรียบเทียบ เลือกผลที่คุณอธิบายซ้ำได้เมื่อสัมภาษณ์",
    ],
    article: "choose-portfolio-pieces",
    template: "Minimal",
    email: "teera.p@example.com",
    th: {
      firstName: "ธีระ", lastName: "พงศ์ไพร", role: "Frontend Developer",
      summary: "นักพัฒนาเว็บที่ดูแลระบบจัดการคำสั่งซื้อให้ทีมคลังสินค้า ถนัดพัฒนาหน้าจอด้วย React และ TypeScript และเขียนชุดทดสอบให้ครอบคลุมงานประจำวันของผู้ใช้",
      work: {
        title: "Frontend Developer", organization: "กล่องคราม ซอฟต์แวร์", period: "ก.ค. 2567 – ปัจจุบัน",
        detail: "แบ่งโหลดข้อมูลหน้ารายการคำสั่งซื้อเป็นหน้า ลดเวลาแสดงรายการแรกจาก 3.2 เหลือ 1.4 วินาทีเมื่อทดสอบกับข้อมูลชุดเดิม\nเขียนชุดทดสอบด้วย Playwright สำหรับขั้นตอนยืนยันการจัดส่ง เพื่อป้องกันการส่งคำขอซ้ำเมื่อกดสองครั้ง",
      },
      project: {
        title: "ระบบจองห้องประชุม", organization: "Next.js, PostgreSQL", period: "มี.ค. 2567",
        detail: "สร้างปฏิทินแสดงเวลาว่างและตรวจช่วงเวลาทับซ้อนก่อนยืนยันการจอง",
      },
      education: { title: "วท.บ. วิทยาการคอมพิวเตอร์", organization: "มหาวิทยาลัยตัวอย่าง", period: "2563 – 2567", detail: "" },
      skills: "TypeScript, React, Next.js, PostgreSQL, Playwright, Git",
      languages: "ไทย (ภาษาแม่), อังกฤษ (ใช้ในการทำงาน)",
    },
    en: {
      firstName: "Teera", lastName: "Pongprai", role: "Frontend Developer",
      summary: "Web developer building order management tools for warehouse teams. I use React and TypeScript to build interfaces and write tests around the tasks staff perform every day.",
      work: {
        title: "Frontend Developer", organization: "Klongkhram Software", period: "Jul 2024 – Present",
        detail: "Added pagination to the order list, cutting time to first results from 3.2 to 1.4 seconds on the same test dataset.\nWrote Playwright tests to catch duplicate shipment requests when a user double-clicks the confirmation button.",
      },
      project: {
        title: "Meeting Room Booking App", organization: "Next.js, PostgreSQL", period: "Mar 2024",
        detail: "Built an availability calendar and checked for overlapping reservations before confirming a booking.",
      },
      education: { title: "B.Sc. in Computer Science", organization: "Example University", period: "2020 – 2024", detail: "" },
      skills: "TypeScript, React, Next.js, PostgreSQL, Playwright, Git",
      languages: "Thai (native), English (professional working proficiency)",
    },
  },
  {
    slug: "accountant",
    label: "พนักงานบัญชี",
    description: "ดูตัวอย่างเรซูเม่สมัครงานบัญชีภาษาไทยและอังกฤษ พร้อมแนวทางเขียนประสบการณ์ตรวจเอกสาร กระทบยอด และใช้ Excel ในงานบัญชีเจ้าหนี้",
    tips: [
      "ระบุประเภทบัญชีและเอกสารที่ดูแล เช่น บัญชีเจ้าหนี้ ใบแจ้งหนี้ และใบสั่งซื้อ เพื่อให้เห็นขอบเขตงาน",
      "เลือกงาน Excel ที่ทำเป็นประจำหนึ่งอย่าง แล้วอธิบายตั้งแต่ข้อมูลที่นำมาเทียบถึงวิธีตามแก้ยอดที่ต่างกัน",
    ],
    article: "show-excel-skills",
    template: "Classic",
    email: "lada.w@example.com",
    th: {
      firstName: "ลดา", lastName: "วรสิน", role: "เจ้าหน้าที่บัญชีเจ้าหนี้",
      summary: "เจ้าหน้าที่บัญชีเจ้าหนี้ที่ดูแลเอกสารตั้งแต่รับใบแจ้งหนี้จนถึงเตรียมรอบจ่าย ชอบจัดระบบตรวจยอดให้ย้อนดูที่มาของรายการแต่ละใบได้",
      work: {
        title: "เจ้าหน้าที่บัญชีเจ้าหนี้", organization: "ใบชา ซัพพลาย", period: "พ.ค. 2566 – ปัจจุบัน",
        detail: "ตรวจใบแจ้งหนี้เฉลี่ย 180 ใบต่อเดือน เทียบกับใบสั่งซื้อและใบรับสินค้าก่อนบันทึกยอด\nใช้ XLOOKUP จับคู่เลขเอกสารกับรายงานคู่ค้า แล้วประสานฝ่ายจัดซื้อเพื่อตรวจสอบส่วนต่างก่อนรอบจ่าย\nสรุปยอดค้างชำระแยกตามวันครบกำหนดให้ฝ่ายการเงินทุกสัปดาห์",
      },
      education: { title: "บัญชีบัณฑิต", organization: "มหาวิทยาลัยตัวอย่าง", period: "2562 – 2566", detail: "" },
      skills: "บัญชีเจ้าหนี้, กระทบยอด, Excel (XLOOKUP และ PivotTable), Express",
      languages: "ไทย (ภาษาแม่), อังกฤษ (อ่านเอกสารธุรกิจได้)",
    },
    en: {
      firstName: "Lada", lastName: "Worasin", role: "Accounts Payable Officer",
      summary: "Accounts payable officer handling invoices from receipt through payment preparation. I keep reconciliation records that let colleagues trace each balance back to its source documents.",
      work: {
        title: "Accounts Payable Officer", organization: "Baicha Supply", period: "May 2023 – Present",
        detail: "Checked an average of 180 monthly invoices against purchase orders and goods receipts before posting.\nMatched document numbers to vendor statements with XLOOKUP and resolved discrepancies with purchasing before each payment run.\nPrepared a weekly report of outstanding balances by due date for the finance team.",
      },
      education: { title: "Bachelor of Accountancy", organization: "Example University", period: "2019 – 2023", detail: "" },
      skills: "Accounts payable, Reconciliation, Excel (XLOOKUP and pivot tables), Express",
      languages: "Thai (native), English (business reading)",
    },
  },
  {
    slug: "marketing",
    label: "การตลาด",
    description: "ตัวอย่างเรซูเม่การตลาดออนไลน์ภาษาไทยและอังกฤษสำหรับสายคอนเทนต์ ดูวิธีอธิบายกลุ่มเป้าหมาย การทดลองข้อความ และผลตอบรับของแคมเปญ",
    tips: [
      "บอกว่าคุณดูแลส่วนไหนของแคมเปญ เช่น คิดหัวข้อ เขียนโพสต์ หรือวัดผล เพื่อแยกผลงานของคุณจากผลงานทั้งทีม",
      "เลือกตัวเลขที่ตอบเป้าหมายจริง ถ้าต้องการให้คนเข้าไปดูสินค้า ให้เทียบอัตราคลิกลิงก์และระบุระยะเวลาทดลอง",
    ],
    article: "write-about-your-work",
    template: "Frame",
    email: "mali.t@example.com",
    th: {
      firstName: "มะลิ", lastName: "ธารทอง", role: "เจ้าหน้าที่การตลาดออนไลน์",
      summary: "นักการตลาดสายคอนเทนต์ที่ใช้คำถามของลูกค้ามาวางแผนโพสต์สินค้า ดูแลตั้งแต่เขียนต้นฉบับไปจนถึงวัดจำนวนคนที่คลิกเข้าไปดูรายละเอียด",
      work: {
        title: "เจ้าหน้าที่การตลาดออนไลน์", organization: "สวนเล็ก สตูดิโอ", period: "ส.ค. 2567 – ปัจจุบัน",
        detail: "รวบรวมคำถามจากกล่องข้อความของร้านต้นไม้ จัดเป็นปฏิทินเนื้อหาและเขียนโพสต์สัปดาห์ละ 4 ชิ้น\nทดลองหัวเรื่องสองแบบเป็นเวลา 4 สัปดาห์ โพสต์ที่เปิดด้วยปัญหาการดูแลต้นไม้มีอัตราคลิก 3.1% เทียบกับ 1.8% ของแบบที่เปิดด้วยชื่อสินค้า\nส่งรายงานรายสัปดาห์ให้ทีมออกแบบเลือกหัวข้อสำหรับวิดีโอสั้น",
      },
      education: { title: "บริหารธุรกิจบัณฑิต สาขาการตลาด", organization: "มหาวิทยาลัยตัวอย่าง", period: "2563 – 2567", detail: "" },
      skills: "วางแผนคอนเทนต์, เขียนโฆษณา, Meta Business Suite, Google Analytics 4",
      languages: "ไทย (ภาษาแม่), อังกฤษ (ใช้ในการทำงาน)",
    },
    en: {
      firstName: "Mali", lastName: "Thanthong", role: "Digital Marketing Executive",
      summary: "Content marketer who turns customer questions into product stories. I plan and write social posts and track how often readers click through to product pages.",
      work: {
        title: "Digital Marketing Executive", organization: "Suanlek Studio", period: "Aug 2024 – Present",
        detail: "Turned questions from a plant shop’s inbox into a content calendar and wrote four posts a week.\nTested two opening lines over four weeks. Plant care questions earned a 3.1% click-through rate compared with 1.8% for product names.\nShared weekly reports with designers to select topics for short videos.",
      },
      education: { title: "B.B.A. in Marketing", organization: "Example University", period: "2020 – 2024", detail: "" },
      skills: "Content planning, Copywriting, Meta Business Suite, Google Analytics 4",
      languages: "Thai (native), English (professional working proficiency)",
    },
  },
  {
    slug: "admin",
    label: "ธุรการ",
    description: "ดูตัวอย่างเรซูเม่สมัครงานธุรการภาษาไทยและอังกฤษ พร้อมวิธีเขียนงานจัดเก็บเอกสาร นัดหมาย และติดตามเรื่องให้ทีมรับช่วงต่อได้",
    tips: [
      "แทนคำกว้าง ๆ อย่าง “ดูแลงานเอกสาร” ด้วยชื่อเอกสาร ขั้นตอนการรับเรื่อง และคนที่คุณส่งงานให้",
      "เล่าระบบติดตามงานหนึ่งอย่าง เช่น วิธีที่เพื่อนร่วมทีมใช้ตารางของคุณค้นหาเรื่องที่รออนุมัติเมื่อคุณลางาน",
    ],
    article: "resume-opening-summary",
    template: "Editorial",
    email: "kanok.n@example.com",
    th: {
      firstName: "กนก", lastName: "นทีสุข", role: "เจ้าหน้าที่ธุรการ",
      summary: "ดูแลเอกสารและตารางนัดหมายให้ทีมบริการลูกค้า 8 คน ถนัดจัดหมวดหมู่ไฟล์และติดตามเรื่องที่รออนุมัติให้คนในทีมรับงานต่อกันได้",
      work: {
        title: "เจ้าหน้าที่ธุรการ", organization: "บ้านเหนือ เซอร์วิส", period: "ม.ค. 2567 – ปัจจุบัน",
        detail: "ลงทะเบียนใบขอซื้อและแนบลิงก์เอกสารในตารางกลาง ระบุผู้รับผิดชอบกับวันครบกำหนดทุกรายการ\nประสานตารางนัดหมายของทีม 8 คนและส่งสรุปงานค้างให้หัวหน้าทีมทุกวันศุกร์\nจัดแฟ้มสัญญาตามปีและชื่อลูกค้า พร้อมทำคู่มือค้นเอกสารสำหรับพนักงานใหม่",
      },
      education: { title: "ปวส. การจัดการสำนักงาน", organization: "วิทยาลัยตัวอย่าง", period: "2564 – 2566", detail: "" },
      skills: "จัดเก็บเอกสาร, ประสานงาน, Microsoft Excel, Google Calendar",
      languages: "ไทย (ภาษาแม่), อังกฤษ (รับโทรศัพท์และตอบอีเมลทั่วไป)",
    },
    en: {
      firstName: "Kanok", lastName: "Nateesuk", role: "Administrative Assistant",
      summary: "Administrative assistant supporting an eight-person customer service team. I organise shared files and track pending approvals so colleagues can pick up each other’s tasks.",
      work: {
        title: "Administrative Assistant", organization: "Bannuea Service", period: "Jan 2024 – Present",
        detail: "Logged purchase requests in a shared tracker with links to source files, owners and due dates.\nCoordinated calendars for eight team members and sent the team lead a summary of open tasks every Friday.\nFiled contracts by year and customer and wrote a retrieval guide for new colleagues.",
      },
      education: { title: "Diploma in Office Management", organization: "Example College", period: "2021 – 2023", detail: "" },
      skills: "Records management, Scheduling, Microsoft Excel, Google Calendar",
      languages: "Thai (native), English (routine calls and emails)",
    },
  },
];
