# Handoff — GitHub Pages / Static Hosting Bundle (`BurmeseCalendar_pages`)

**อัปเดตล่าสุด:** 2026-12-27 (ปรับหัวข้อปฏิทินรายเดือนเป็น `ปฏิทินฤกษ์มงคลตำราหลวงปู่โอภาส โอภาโส เดือน <เดือน> พ.ศ. <ปี> (ค.ศ. <ปี>)` และคงหัวข้อดัชนีวันมงคลรายปีตามเดิม)  
**โฟลเดอร์งาน:** `D:\000-GA\ahba\BurmeseCalendar_pages\`  
**สถานะ:** พร้อมอัปโหลดขึ้น GitHub Pages / Vercel / Cloudflare Pages / Netlify ได้ทันที

---

## 1. โครงสร้างไฟล์

- `index.html` (คัดลอกจาก `BurmeseCalendar\web\`)
- `style.css` (คัดลอกจาก `BurmeseCalendar\web\` — โทนตำราพม่ายุคโบราณ/ใบลาน/สมุดข่อย)
- `app.js` (คัดลอกจาก `BurmeseCalendar\web\` และแก้ `CONFIG.dataBasePath` เป็น `"./data/"`)
- `.nojekyll` (ไฟล์เปล่า `0 bytes` สำหรับ GitHub Pages)
- `data\` (รวมเฉพาะ JSON 7 ปี พ.ศ. 2569–2575 — ไม่มี `raw_*`, `*.py` หรือไฟล์ทดสอบอื่น):
  - `myanmar_calendar_th_2569_dec17_31.json`
  - `myanmar_calendar_th_2570.json`
  - `myanmar_calendar_th_2571.json`
  - `myanmar_calendar_th_2572.json`
  - `myanmar_calendar_th_2573.json`
  - `myanmar_calendar_th_2574.json`
  - `myanmar_calendar_th_2575.json`

## 2. ข้อจำกัดที่รักษาไว้

- ไม่ได้แก้ไขไฟล์ใดๆ ใน `D:\000-GA\ahba\BurmeseCalendar\` หรือ `D:\000-GA\ahba\BurmeseCalendar\web\`
- ไม่ได้คัดลอก `raw_*`, `*.py`, `*.md`, หรือ `myanmar_calendar_th_dec17_22.json` เข้ามาในชุดนี้

## 3. การทดสอบในเครื่อง

```powershell
py -3 -m http.server 4180 --bind 127.0.0.1 --directory "D:\000-GA\ahba\BurmeseCalendar_pages"
```
เปิด `http://127.0.0.1:4180/` (ห้ามเปิด `file://` โดยตรง)

## 4. การDeploy ขึ้น GitHub Pages

1. Push เนื้อหาทั้งหมดในโฟลเดอร์ `BurmeseCalendar_pages\` ขึ้น root ของ repo (เช่น branch `main`)
2. ไปที่ **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**
3. `.nojekyll` จะป้องกันไม่ให้ Jekyll ประมวลผลหรือตัดไฟล์ใดๆ
