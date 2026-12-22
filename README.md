# MadeMeResume

เว็บสร้างเรซูเม่ด้วย Next.js App Router และ TypeScript ผู้ใช้กรอกข้อมูลภาษาไทยหรืออังกฤษ เลือกเทมเพลตได้ 6 แบบ ได้แก่ Modern, Classic, Minimal, Studio, Editorial และ Frame แล้วดาวน์โหลด PDF ขนาด A4 ได้โดยไม่ต้องสมัครสมาชิก

## เริ่มใช้งาน

ใช้ Node.js 22 หรือ 24 และ npm จากโฟลเดอร์โปรเจกต์

```powershell
npm ci
npm run dev
```

เปิด [หน้าแรก](http://localhost:3000/) เพื่อดูเทมเพลต วิธีใช้งาน และคำถามที่พบบ่อย เลือกตัวอย่างภาษาไทยหรืออังกฤษแล้วกด “ใช้แบบนี้” เพื่อเปิด [หน้าสร้างเรซูเม่](http://localhost:3000/builder/) หากมีฉบับร่างอยู่แล้ว ระบบจะใช้ข้อมูลเดิมและเปลี่ยนเฉพาะเทมเพลต สี และภาษาหัวข้อ หากยังไม่มีฉบับร่าง จะเปิดแบบฟอร์มว่างพร้อมเทมเพลตและภาษาหัวข้อที่เลือก

กด “สร้างเรซูเม่ฟรี” เพื่อเริ่มกรอกข้อมูลในแบบฟอร์มว่าง หากต้องการทดลองด้วยข้อมูลสมมติ ให้เลือก “ใช้ข้อมูลตัวอย่าง” ที่ท้ายแบบฟอร์ม บนคอมพิวเตอร์ให้กดลูกศรตรงเส้นแบ่งเพื่อพับหรือเปิดแถบแก้ไข ลากเส้นแบ่งเพื่อปรับความกว้าง หรือดับเบิลคลิกที่เส้นเพื่อคืนขนาดเดิม ใช้ปุ่มลูกศรซ้ายและขวาได้เมื่อโฟกัสเส้นแบ่ง บนมือถือให้แตะไอคอนรูปตาเพื่อดูตัวอย่าง แล้วแตะ “กลับไปแก้ไข” ที่มุมซ้ายบนเพื่อกลับมาที่ฟอร์ม กดโลโก้เพื่อกลับหน้าแรก เมื่อบันทึกข้อมูลแล้ว ปุ่มหลักจะเปลี่ยนเป็น “แก้ไขเรซูเม่ต่อ”

ที่ท้ายแท็บ “เนื้อหา” กด “เพิ่มหัวข้อ” เพื่อเพิ่มโปรเจกต์ ใบรับรอง รางวัล กิจกรรม หลักสูตร หรือกำหนดหัวข้อเอง บนมือถือแตะปุ่มลูกศรขึ้นลงข้างหัวข้อหรือ “จัดลำดับหัวข้อ” ท้ายฟอร์ม ใช้ลูกศรย้ายทีละตำแหน่งแล้วแตะ “บันทึกลำดับ” บนคอมพิวเตอร์ลากจุดข้างหัวข้อเพื่อเรียงลำดับได้ กดปุ่ม `…` เพื่อย้าย เปลี่ยนชื่อ ซ่อน หรือลบหัวข้อที่เพิ่มเข้ามา หัวข้อที่ว่างหรือซ่อนอยู่จะไม่แสดงในตัวอย่างและ PDF เพิ่มลิงก์ LinkedIn, GitHub หรือเว็บไซต์อื่น ๆ ได้ในข้อมูลส่วนตัว

เมื่อเลือกรูป ให้เลือกกรอบวงกลมหรือสี่เหลี่ยม ลากรูปเพื่อจัดตำแหน่งและเลื่อนแถบซูม แล้วกด “ใช้รูปนี้” กดรูปโปรไฟล์อีกครั้งเพื่อครอปใหม่ได้

ในแท็บ “ปรับแต่ง” กรอกสีในช่อง HEX ได้ทั้งแบบมีหรือไม่มี `#` รหัส 6 หลักจะแสดงผลทันที ส่วนรหัส 3 หลัก เช่น `#ABC` ให้กด Enter หรือออกจากช่องเพื่อใช้สี `#AABBCC`

## ตัวอย่างเรซูเม่ตามสายงาน

เลือก “ตัวอย่าง” ที่หน้าแรกเพื่อดูเรซูเม่เด็กจบใหม่ นักศึกษาฝึกงาน โปรแกรมเมอร์ พนักงานบัญชี การตลาด หรือธุรการ สลับระหว่างภาษาไทยกับ English แล้วกด “ใช้ตัวอย่างนี้สร้างเรซูเม่” เพื่อเปิดฉบับใหม่พร้อมเนื้อหาในภาษาที่เลือก เปลี่ยนข้อมูลสมมติเป็นข้อมูลของคุณก่อนดาวน์โหลด PDF

## เรซูเม่หลายฉบับ

กด “เรซูเม่ของฉัน” ที่หน้าแรก หรือปุ่มรูปโฟลเดอร์ข้างชื่อเอกสารในหน้าแก้ไข เลือก “สร้างฉบับใหม่” เพื่อเริ่มจากหน้าว่าง หรือ “ทำสำเนาฉบับนี้” เพื่อคัดลอกเนื้อหา รูป และการออกแบบ ตั้งชื่อตามตำแหน่งหรือบริษัท แล้วแก้ไขแต่ละฉบับได้แยกกัน ชื่อเอกสารจะใช้เป็นชื่อไฟล์ PDF ด้วย

กดชื่อในรายการเพื่อสลับฉบับ ปุ่มดินสอข้างชื่อเอกสารใช้เปลี่ยนชื่อได้ หากต้องการลบ ให้เปิดฉบับนั้น กดรูปถังขยะในรายการ แล้วยืนยันชื่อฉบับที่จะลบ ฉบับร่างจากเว็บเวอร์ชันก่อนจะอยู่ในรายการโดยอัตโนมัติ

## ข้อมูลส่วนตัว

- เบราว์เซอร์เก็บแต่ละฉบับใน localStorage ของเว็บไซต์นั้น จำนวนฉบับขึ้นอยู่กับพื้นที่ว่างและขนาดรูป ข้อมูลจะไม่ย้ายไปอุปกรณ์ เบราว์เซอร์ หรือโดเมนอื่นโดยอัตโนมัติ
- เปิดคนละฉบับในสองแท็บเพื่อแก้พร้อมกันได้ ถ้าอีกแท็บแก้ฉบับเดียวกัน ระบบจะพักการบันทึกในแท็บที่เปิดข้อมูลเก่า คุณยังดาวน์โหลด PDF หรือทำสำเนาของแท็บนั้นได้ กด “เปิดฉบับล่าสุด” เพื่อกลับไปแก้ข้อมูลที่บันทึกไว้
- เมื่อบันทึกไม่สำเร็จ จะมีแถบเตือนทั้งบนมือถือและคอมพิวเตอร์ กด “ลองอีกครั้ง” หรือดาวน์โหลด PDF ก่อนปิดแท็บ
- หากใช้เครื่องสาธารณะ ให้ดาวน์โหลดไฟล์แล้วลบฉบับของคุณจากรายการ “เรซูเม่ของฉัน” ก่อนปิดทุกแท็บ
- เว็บรองรับ JPEG, PNG และ WebP ขนาดไม่เกิน 5 MB และเก็บทั้งภาพย่อก่อนครอปและรูปที่ครอปแล้วในฉบับร่างบนเบราว์เซอร์ เพื่อให้จัดกรอบใหม่ได้โดยไม่ต้องเลือกรูปซ้ำ
- ฟอนต์และรูปตัวอย่างให้บริการจากเว็บนี้ การสร้าง PDF ใช้ PDFKit ในเครื่องของผู้ใช้

## ดาวน์โหลด PDF

ก่อนดาวน์โหลด PDF เว็บจะเตือนหากไม่มีชื่อหรือช่องทางติดต่อ หรือกรอกอีเมลผิดรูปแบบ กด “กลับไปแก้ไข” เพื่อไปยังช่องที่ต้องตรวจ หรือ “ดาวน์โหลดต่อ” เพื่อใช้ข้อมูลตามที่กรอก

## บิลด์

URL หลักของเว็บคือ `https://resume-web-beryl.vercel.app` หากเปลี่ยนโดเมน ให้ตั้งตัวแปรสภาพแวดล้อม `SITE_URL` เป็น URL รากของโดเมนใหม่ก่อนบิลด์ ระบบจะใช้โดเมนนั้นใน canonical URL, รูปตัวอย่างเมื่อแชร์, ข้อมูลบทความ และ `/sitemap.xml`

สำหรับ Next.js บน Node.js ให้ใช้ `npm run build` แล้ว `npm start` สำหรับโฮสต์ไฟล์สแตติกให้สั่งใน PowerShell ดังนี้

```powershell
$env:RESUME_STATIC_EXPORT = "1"
npm run build
Remove-Item Env:RESUME_STATIC_EXPORT
```

นำเนื้อหาใน `out/` ไปวางที่รากของเว็บไซต์ โฟลเดอร์ซอร์สที่มี `.openai/hosting.json` จะเลือกโหมดสแตติกอัตโนมัติ

## Google Search Console

เว็บหลัก `https://resume-web-beryl.vercel.app/` มีแท็กยืนยันของ Google ใน `app/layout.tsx` แล้ว หากใช้โดเมนอื่น ให้ตั้ง `SITE_URL` ให้ตรงกับโดเมนใหม่ แล้วเพิ่มเว็บไซต์แบบ URL prefix ใน [Search Console](https://search.google.com/search-console/) เลือกยืนยันด้วยแท็ก HTML แล้วใส่เฉพาะค่าจาก `content` ลงในตัวแปรสภาพแวดล้อม `GOOGLE_SITE_VERIFICATION` บนโฮสต์ก่อนบิลด์ ค่านี้จะใช้แทนแท็กเริ่มต้น

เมื่อเผยแพร่แล้ว ตรวจว่า HTML ของหน้าแรกมีแท็ก `google-site-verification` ตามที่ Google ให้มา กด “ยืนยัน” ใน Search Console แล้วส่ง `sitemap.xml` ในเมนู Sitemap เก็บแท็กไว้สำหรับการตรวจซ้ำของ Google

## ทดสอบ

รัน `npm run lint` เพื่อตรวจโค้ด สำหรับชุดทดสอบในเบราว์เซอร์ ให้รัน `npx playwright install chromium` หนึ่งครั้ง จากนั้นรัน `npm run build` ในโหมด Node.js และ `npm run test:e2e` ชุดทดสอบจะเปิดเซิร์ฟเวอร์ชั่วคราวที่พอร์ต 39771 และใช้พื้นที่จัดเก็บแยกจากฉบับร่างของผู้ใช้

## โครงสร้าง

- `app/brand.ts` กำหนดชื่อที่แสดงบนเว็บ ในแท็บเบราว์เซอร์ และในข้อมูลผู้สร้างไฟล์ PDF
- `app/page.tsx` และ `app/home.css` แสดงหน้าแรกและแกลเลอรีเทมเพลต
- `app/resume.ts` กำหนดรายการเทมเพลตและสีประจำแบบ ส่วน `app/showcase.ts` เก็บตัวอย่างภาษาไทยและวิธีเปิดเทมเพลตโดยรักษาข้อมูลที่บันทึกไว้
- `app/builder/page.tsx` และ `app/Builder.tsx` จัดการหน้าสร้างเรซูเม่ ตัวอย่างบนหน้าจอ และการตรวจก่อนดาวน์โหลด
- `app/useDraft.ts` จัดการฉบับร่าง ประวัติการแก้ไข และการบันทึกเมื่อเปิดหลายแท็บ
- `app/Editor.tsx` รวมแบบฟอร์ม การจัดลำดับรายการ และตัวเลือกการออกแบบ
- `app/SectionList.tsx` จัดการหัวข้อและลำดับในเรซูเม่ ส่วน `app/PhotoPicker.tsx` จัดการรูปโปรไฟล์และการครอป
- `app/resume.ts` เก็บชนิดข้อมูล ข้อมูลตัวอย่าง และตรวจสอบฉบับร่างที่บันทึกไว้
- `app/document.ts` จัดบรรทัดและแบ่งหน้าให้ตัวอย่าง SVG และ PDF ใช้พิกัดเดียวกัน
- `app/Paper.tsx` และ `app/pdf.ts` แสดงตัวอย่างและสร้างไฟล์ดาวน์โหลด

## ทรัพยากร

ฟอนต์ Inter และ Noto Sans Thai ใช้สัญญาอนุญาต SIL Open Font License สำเนาสัญญาอนุญาตอยู่ใน `public/fonts/`

รูปบุคคลสมมติที่ `public/profile.jpg` สร้างด้วย ImageGen ในตัวและแปลงเป็น JPEG โดยใช้คำสั่งต่อไปนี้

> Photorealistic square professional resume headshot of a fictional 28-year-old Thai woman who is a product designer. Warm genuine smile showing teeth, looking straight at camera. Espresso dark long hair worn loose with a natural side part, tucked behind one ear, charcoal navy blazer over white crew-neck shirt. Head and upper shoulders cleanly centered for a circular crop, full hair with a little headroom. Seamless cool light blue-gray studio background, soft daylight, natural skin, sharp focus. No text or graphics.

ภาพบุคคลสมมติบนหน้าแรกที่ `public/hero.webp` สร้างด้วย ImageGen ในตัวและแปลงเป็น WebP โดยใช้คำสั่งต่อไปนี้

> Create one premium, realistic editorial advertising PHOTO CUTOUT on a fully TRANSPARENT alpha background for a young professional resume website. A single charismatic 25-year-old Thai woman, young creative designer with warm medium-light skin and black hair in a casually messy high bun with a few soft loose wisps, wearing stylish black round-oval optical glasses, tiny silver ear studs, and a tactile sunshine yellow relaxed chunky cotton knit sweater over a white crew neck. She smiles joyfully with teeth showing, direct eye contact, head slightly tilted, confident friendly natural expression. She holds a slim closed vivid ultramarine cobalt blue document folder with a few crisp white pages slightly peeking out, hugged casually diagonally across the lower part of her torso with her forearms. Fingers in a natural relaxed grip. No lettering or designs on folder. Stylish modern Bangkok studio campaign photography. Her shoulders are turned slightly toward the viewer's LEFT, her head faces the viewer, her figure is centered and upright. Vertical composition from slightly below hips to just above hair, show both elbows fully within frame with a little breathing room either side and all hair visible. Soft spacious front-left studio lighting, crisp realistic skin texture, bold rich saturated colors, natural skin tones and soft dimensional shadows on clothing only. A sharp photographic cutout of the woman alone with folder. NO backdrop, no ground shadow, no outlines, no stickers, no shapes, no text, no company branding, no jewelry other than tiny ear studs, no table or laptop.
