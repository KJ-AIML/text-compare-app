# 📝 Text Compare App

โปรแกรมเปรียบเทียบข้อความพร้อมฟีเจอร์ Highlight และ Comment

## ฟีเจอร์

- **3 หน้าต่างข้อความ** สำหรับวางข้อความที่ต้องการเปรียบเทียบ
- **Highlight สีได้ 6 สี** เหลือง, เขียว, ฟ้า, ชมพู, ม่วง, ส้ม
- **เพิ่ม Comment** ใส่ comment สำหรับแต่ละ highlight ได้
- **บันทึก/โหลดข้อมูล** บันทึกงานเป็นไฟล์ JSON เพื่อกลับมาทำต่อได้
- **Desktop App** ทำงานเป็นแอปพลิเคชันบนคอมพิวเตอร์

## วิธีใช้งาน

### 1. แก้ไขข้อความ
- คลิกปุ่ม ✏️ ที่มุมขวาบนของแต่ละหน้าต่าง
- วางหรือพิมพ์ข้อความที่ต้องการ
- คลิก ✓ เพื่อบันทึก หรือ ✕ เพื่อยกเลิก

### 2. Highlight ข้อความ
- เลือกสีที่ต้องการจากด้านบน (6 สี)
- คลุมข้อความที่ต้องการ highlight
- คลิกปุ่ม "🖍️ Highlight ที่เลือก"
- คลิกที่ highlight เพื่อลบ

### 3. เพิ่ม Comment
- สร้าง highlight ก่อน (ดูวิธีข้างบน)
- ไปที่แผง Comments ทางด้านขวา
- เลือก highlight จากรายการ dropdown
- พิมพ์ comment แล้วคลิก "เพิ่ม"

### 4. บันทึก/โหลดข้อมูล
- คลิก "💾 บันทึก" เพื่อบันทึกงานเป็นไฟล์ JSON
- คลิก "📂 โหลด" เพื่อโหลดงานเดิมกลับมา

## วิธีรันโปรแกรม

### Development Mode (Web Browser)
```bash
cd text-compare-app
npm run dev
```
แล้วเปิด http://localhost:5173 ในเบราว์เซอร์

### Desktop App (Electron)
```bash
cd text-compare-app
npm run electron:dev
```

## โครงสร้างไฟล์

```
text-compare-app/
├── electron/
│   ├── main.cjs       # Electron main process
│   └── preload.cjs    # Preload script
├── src/
│   ├── components/
│   │   ├── TextPane.jsx      # Component หน้าต่างข้อความ
│   │   └── CommentPanel.jsx  # Component แผง Comment
│   ├── App.jsx         # Main App Component
│   ├── main.jsx        # Entry Point
│   └── styles.css      # Global Styles
├── index.html
├── package.json
└── vite.config.js
```

## เทคโนโลยีที่ใช้

- **Electron** - สร้าง Desktop App
- **React** - UI Framework
- **Vite** - Build Tool
