# MadeMeResume

เว็บสร้างเรซูเม่ด้วย Next.js App Router และ TypeScript ผู้ใช้กรอกข้อมูลภาษาไทยหรืออังกฤษ เลือก Modern, Classic หรือ Minimal และดาวน์โหลด PDF ขนาด A4 ได้โดยไม่ต้องสมัครสมาชิก

## เริ่มใช้งาน

ใช้ Node.js 22 หรือ 24 และ npm จากโฟลเดอร์โปรเจกต์

```powershell
npm ci
npm run dev
```

เปิด [หน้าแรก](http://localhost:3000/) เพื่อดูเทมเพลต วิธีใช้งาน และคำถามที่พบบ่อย เลือกตัวอย่างภาษาไทยหรืออังกฤษแล้วกด “ใช้แบบนี้” เพื่อเปิด [หน้าสร้างเรซูเม่](http://localhost:3000/builder/) หากมีฉบับร่างอยู่แล้ว ระบบจะใช้ข้อมูลเดิมและเปลี่ยนเฉพาะเทมเพลต สี และภาษาหัวข้อ หากยังไม่มีฉบับร่าง จะเปิดแบบฟอร์มว่างพร้อมเทมเพลตและภาษาหัวข้อที่เลือก

กด “สร้างเรซูเม่ฟรี” เพื่อเริ่มกรอกข้อมูลในแบบฟอร์มว่าง หากต้องการทดลองด้วยข้อมูลสมมติ ให้เลือก “ใช้ข้อมูลตัวอย่าง” ที่ท้ายแบบฟอร์ม บนมือถือให้แตะไอคอนรูปตาเพื่อดูตัวอย่าง กดโลโก้เพื่อกลับหน้าแรก เมื่อบันทึกข้อมูลแล้ว ปุ่มหลักจะเปลี่ยนเป็น “แก้ไขเรซูเม่ต่อ”

## ข้อมูลส่วนตัว

- เบราว์เซอร์เก็บฉบับร่างล่าสุดเพียงชุดเดียวใน localStorage ของเว็บไซต์นั้น ข้อมูลจะไม่ย้ายไปอุปกรณ์ เบราว์เซอร์ หรือโดเมนอื่นโดยอัตโนมัติ
- หากใช้เครื่องสาธารณะ ให้ดาวน์โหลดไฟล์แล้วกด “เริ่มใหม่” และปิดแท็บเพื่อไม่ให้ผู้อื่นย้อนกลับไปดูข้อมูล
- เว็บย่อและครอปรูปโปรไฟล์เป็นสี่เหลี่ยมจัตุรัสในเบราว์เซอร์ รองรับ JPEG, PNG และ WebP ขนาดไม่เกิน 5 MB
- ฟอนต์และรูปตัวอย่างให้บริการจากเว็บนี้ การสร้าง PDF ใช้ PDFKit ในเครื่องของผู้ใช้

## บิลด์

สำหรับ Next.js บน Node.js ให้ใช้ `npm run build` แล้ว `npm start` สำหรับโฮสต์ไฟล์สแตติกให้สั่งใน PowerShell ดังนี้

```powershell
$env:RESUME_STATIC_EXPORT = "1"
npm run build
Remove-Item Env:RESUME_STATIC_EXPORT
```

นำเนื้อหาใน `out/` ไปวางที่รากของเว็บไซต์ โฟลเดอร์ซอร์สที่มี `.openai/hosting.json` จะเลือกโหมดสแตติกอัตโนมัติ

## โครงสร้าง

- `app/brand.ts` กำหนดชื่อที่แสดงบนเว็บ ในแท็บเบราว์เซอร์ และในข้อมูลผู้สร้างไฟล์ PDF
- `app/page.tsx` และ `app/home.css` แสดงหน้าแรกและแกลเลอรีเทมเพลต
- `app/showcase.ts` กำหนดชุดสี ตัวอย่างภาษาไทย และวิธีเปิดเทมเพลตโดยรักษาข้อมูลที่บันทึกไว้
- `app/builder/page.tsx` และ `app/Builder.tsx` จัดการหน้าสร้างเรซูเม่ ฉบับร่าง ประวัติการแก้ไข และตัวอย่างบนหน้าจอ
- `app/Editor.tsx` รวมแบบฟอร์ม การจัดลำดับรายการ และตัวเลือกการออกแบบ
- `app/resume.ts` เก็บชนิดข้อมูล ข้อมูลตัวอย่าง และการประมวลผลรูปภาพ
- `app/document.ts` จัดบรรทัดและแบ่งหน้าให้ตัวอย่าง SVG และ PDF ใช้พิกัดเดียวกัน
- `app/Paper.tsx` และ `app/pdf.ts` แสดงตัวอย่างและสร้างไฟล์ดาวน์โหลด

## ทรัพยากร

ฟอนต์ Inter และ Noto Sans Thai ใช้สัญญาอนุญาต SIL Open Font License สำเนาสัญญาอนุญาตอยู่ใน `public/fonts/`

รูปบุคคลสมมติที่ `public/profile.jpg` สร้างด้วย ImageGen ในตัวและแปลงเป็น JPEG โดยใช้คำสั่งต่อไปนี้

> Photorealistic square professional resume headshot of a fictional 28-year-old Thai woman who is a product designer. Warm genuine smile showing teeth, looking straight at camera. Espresso dark long hair worn loose with a natural side part, tucked behind one ear, charcoal navy blazer over white crew-neck shirt. Head and upper shoulders cleanly centered for a circular crop, full hair with a little headroom. Seamless cool light blue-gray studio background, soft daylight, natural skin, sharp focus. No text or graphics.

ภาพบุคคลสมมติบนหน้าแรกที่ `public/hero.webp` สร้างด้วย ImageGen ในตัวและแปลงเป็น WebP โดยใช้คำสั่งต่อไปนี้

> Create one premium, realistic editorial advertising PHOTO CUTOUT on a fully TRANSPARENT alpha background for a young professional resume website. A single charismatic 25-year-old Thai woman, young creative designer with warm medium-light skin and black hair in a casually messy high bun with a few soft loose wisps, wearing stylish black round-oval optical glasses, tiny silver ear studs, and a tactile sunshine yellow relaxed chunky cotton knit sweater over a white crew neck. She smiles joyfully with teeth showing, direct eye contact, head slightly tilted, confident friendly natural expression. She holds a slim closed vivid ultramarine cobalt blue document folder with a few crisp white pages slightly peeking out, hugged casually diagonally across the lower part of her torso with her forearms. Fingers in a natural relaxed grip. No lettering or designs on folder. Stylish modern Bangkok studio campaign photography. Her shoulders are turned slightly toward the viewer's LEFT, her head faces the viewer, her figure is centered and upright. Vertical composition from slightly below hips to just above hair, show both elbows fully within frame with a little breathing room either side and all hair visible. Soft spacious front-left studio lighting, crisp realistic skin texture, bold rich saturated colors, natural skin tones and soft dimensional shadows on clothing only. A sharp photographic cutout of the woman alone with folder. NO backdrop, no ground shadow, no outlines, no stickers, no shapes, no text, no company branding, no jewelry other than tiny ear studs, no table or laptop.
