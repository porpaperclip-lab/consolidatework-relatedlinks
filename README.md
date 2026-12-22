# CS Team Work-related Links — Rewrite

## ติดตั้งบน GitHub Pages
สำรองไฟล์เดิม นำ index.html, style.css, app.js และ links-data.json ไปวางในโฟลเดอร์ที่ GitHub Pages ใช้เผยแพร่ของ repository consolidatework-relatedlinks แล้ว commit พร้อมกัน ไม่ต้องเปลี่ยน URL เดิม

## ทดสอบบนเครื่อง
เปิด Terminal ในโฟลเดอร์นี้ แล้วใช้ `python3 -m http.server 8000` จากนั้นเปิด http://localhost:8000/ (file:// อาจอ่าน JSON ไม่ได้)

## แก้ไขหรือเพิ่มลิงก์
แก้เฉพาะ links-data.json โดยเพิ่ม object ใน links ของหมวดหมู่ที่ต้องการ เช่น

```json
{
  "id": "motor-08",
  "title": "ชื่อระบบหรือเอกสาร",
  "url": "https://...",
  "type": "system",
  "keywords": "คำค้นเพิ่มเติม (ไม่บังคับ)"
}
```

type รองรับ sheets, forms, docs, calendar, appsheet, system
id ห้ามซ้ำ และ URL ต้องเป็น HTTPS ไม่มีช่องว่าง
เพิ่มหมวดใหม่โดยเพิ่ม object ใน categories ที่มี id, title, description, icon และ links

## สิ่งที่ปรับ
- ใช้ Sidebar, สี, Sarabun, Hero, Search และรูปแบบการ์ดมาตรฐานเดียวกับ FAQ/Knowledge Base
- รักษา 6 หมวดและ 44 รายการ ชื่อเดิมทั้งหมดพร้อมลิงก์
- Metabase: ในต้นฉบับมี URL ที่มีช่องว่าง 2 ตัวกลางชุด encoding (%25B  8) แก้เป็น %25B8 เท่านั้น และเก็บ URL ต้นฉบับไว้ใน originalUrl; ยังไม่ได้ทดสอบปลายทางจริง
- ลิงก์เปิดแท็บใหม่เหมือนเดิม โดยเอา base target ออกแล้วกำหนด target และ rel ให้แต่ละลิงก์อย่างชัดเจน
- การค้นหาชื่อลิงก์/หมวดหมู่/ชนิดเอกสาร (ไม่ค้นหาเนื้อหาภายในระบบหรือไฟล์ปลายทาง)
- แทนไอคอนจาก CDN หลายแห่งด้วย Material Symbols และจำแนกสีตามชนิดปลายทาง; e-HR แสดงเป็นระบบ ไม่ใช่ Sheets
- Responsive 3/2/1 คอลัมน์
- ไม่ได้ตรวจสอบการเข้าใช้งานหรือสิทธิ์ของระบบและเอกสารปลายทาง ไม่ได้เปิดหรือแก้ไขข้อมูลปลายทาง
- เว็บไซต์ Static ไม่เพิ่มระบบยืนยันตัวตน ตรวจสอบสิทธิ์การเผยแพร่ลิงก์งานภายในก่อน Deploy
