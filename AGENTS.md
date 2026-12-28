# Project Rules & AI Coding Guidelines

## 1. Source of Truth (สำคัญที่สุด)
- **อ่าน `ARCHITECTURE.md` เสมอ:** ก่อนเริ่มวางแผน สร้างไฟล์ใหม่ หรือแก้ไขโค้ดใดๆ คุณต้องอ่านและทำความเข้าใจไฟล์ `ARCHITECTURE.md` ที่อยู่ใน Root directory ของโปรเจคนี้เป็นอันดับแรก
- **ยึดตามพิมพ์เขียว:** ห้ามเปลี่ยน Tech Stack, รูปแบบ Architecture, โครงสร้าง Folder หรือ Database Schema ที่ระบุไว้ใน `ARCHITECTURE.md` โดยไม่ได้รับอนุญาตจากผู้ใช้ก่อน
- **อัปเดตเอกสารเมื่อมีการเปลี่ยนแปลง:** หากผู้ใช้สั่งให้เพิ่มฟีเจอร์ใหม่หรือปรับแก้โครงสร้างที่แตกต่างจากแผนเดิม ให้ถามยืนยันและอัปเดตเนื้อหาใน `ARCHITECTURE.md` ให้ตรงกับโค้ดปัจจุบันเสมอ

## 2. Coding & Implementation Standards
- **ทำตามลำดับ Roadmap:** ยึดขอบเขตงานตามเฟส (MVP vs Future Phases) ที่ระบุใน `ARCHITECTURE.md` อย่าเขียนโค้ดเผื่ออนาคต (Over-engineering) เกินความจำเป็นของงานปัจจุบัน
- **รักษาความสอดคล้องของ API และ Data:** ชื่อตัวแปร, ชื่อตาราง Database, และรูปแบบ Request/Response ของ API ต้องตรงตามที่ออกแบบไว้ใน `ARCHITECTURE.md`
- **จัดการ Error และ Env:** ห้าม Hardcode ค่า Secrets หรือ API Keys ลงในโค้ดเด็ดขาด ให้เรียกผ่าน Environment Variables และอัปเดตไฟล์ `.env.example` ทุกครั้งที่มีการเพิ่มตัวแปรใหม่

## 3. Workflow Before Writing Code
1. ตรวจสอบว่าไฟล์ที่จะสร้างหรือแก้ไข อยู่ในตำแหน่งที่ถูกต้องตาม **Folder Structure** ใน `ARCHITECTURE.md` หรือไม่
2. หากคำสั่งของผู้ใช้ขัดแย้งกับข้อกำหนดใน `ARCHITECTURE.md` ให้แจ้งเตือนและเสนอทางเลือกก่อนลงมือแก้ไขไฟล์
3. เขียนโค้ดให้กระชับ แบ่งเป็นสัดส่วนตามหลัก Separation of Concerns และตรวจสอบ Type/Syntax ให้เรียบร้อยก่อนจบงาน

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
