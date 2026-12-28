# Asteroid Tracker — Software Architecture Blueprint

> **Goal:** Production-ready Portfolio Project  
> **Architecture Pattern:** Backend-for-Frontend (BFF) with Read-Through Caching  
> **Budget Constraint:** Free Tier 100%

---

## 1. Scope & MVP Refinement

### Phase 1: MVP (Core Portfolio Deliverable)
* **Live Weekly Dashboard:** ดึงและแสดงรายการดาวเคราะห์น้อยที่โคจรใกล้โลก (NEO) ในช่วง 7 วันล่าสุด/ถัดไป
* **Risk Highlighting & Summary Cards:** สรุปตัวเลขสำคัญด้านบน (จำนวนทั้งหมด, จำนวนดวงที่ Potentially Hazardous, ดวงที่เข้าใกล้โลกที่สุด, ดวงที่เร็วที่สุด)
* **Interactive Filtering & Sorting:** กรองตามสถานะอันตราย (All / Hazardous Only) และเรียงลำดับตามขนาด, ความเร็ว, หรือระยะห่าง
* **Asteroid Detail Modal/Drawer:** คลิกดูรายละเอียดเชิงลึกของแต่ละดวง (ข้อมูลวงโคจร, เทียบขนาดกับวัตถุที่เข้าใจง่าย เช่น สนามฟุตบอล/ตึกใบหยก, ลิงก์ไปยัง NASA JPL)
* **Basic Data Visualization:** กราฟ Scatter Plot เทียบ **ความเร็ว vs ระยะห่าง** (จุดสีแดงคือ Hazardous)

### Phase 2+: Future Enhancements
* **Automated Alerts:** Cron Job เช็กข้อมูลทุกเช้า และส่งแจ้งเตือนเข้า **LINE Messaging API** เมื่อพบวัตถุระดับอันตรายเข้าใกล้โลก
* **User Accounts & Watchlist:** ระบบ Login ให้ผู้ใช้กด Bookmark ดาวเคราะห์น้อยที่สนใจ
* **AI Explainer:** ใช้ LLM สรุปข้อมูลเทคนิคยากๆ เป็นภาษาชาวบ้าน หรือถาม-ตอบกับข้อมูลของดวงนั้นๆ
* **3D Orbit Visualizer:** ใช้ Three.js / React Three Fiber จำลองวงโคจรแบบ 3D

---

## 2. System Architecture

รูปแบบสถาปัตยกรรมที่เลือกใช้คือ **Backend-for-Frontend (BFF) with Read-Through Caching**

### เหตุผลที่เลือกสถาปัตยกรรมนี้
* **แก้ปัญหา Bottleneck & Rate Limit:** NASA NeoWs API จำกัด Rate Limit การให้ฝั่ง Server เป็นคนดึงข้อมูลแล้ว Cache ไว้ใน Database จะทำให้เว็บโหลดเร็ว และไม่โดน NASA บล็อก
* **ความปลอดภัย:** ไม่เปิดเผย `NASA_API_KEY` บนฝั่ง Client

```mermaid
flowchart LR
    User([User Browser]) -->|HTTPS| Web[Next.js App Router / Vercel]
    
    subgraph AppLayer [Application & API Layer]
        Web --> SSR[Server Components / UI]
        Web --> API[Next.js Route Handlers /api/*]
    end
    
    API -->|1. Check Cache| DB[(Supabase PostgreSQL)]
    API -->|2. Cache Miss / Expired| NASA[NASA NeoWs API]
    NASA -->|JSON Feed| API
    API -->|3. Normalize & Upsert| DB
    
    subgraph Phase2 [Phase 2: Optional]
        Cron[Vercel Cron / GitHub Actions] -.-> API
        API -.-> LINE[LINE Messaging API]
    end
```

### จุดที่อาจเป็นคอขวด (Bottlenecks) & แนวทางแก้ไข
1. **Cold Start ของ NASA API:** API ของ NASA อาจตอบสนองช้า (1–3 วินาที) → **ทางแก้:** ใช้ Cache TTL (เช่น 6 ชั่วโมง) ใน Supabase
2. **ขนาดข้อมูล JSON:** ข้อมูลดิบจาก NeoWs มีฟิลด์ซ้อนลึกหลายชั้น → **ทางแก้:** แปลงข้อมูล (Transform/Normalize) ให้แบนราบ (Flat) และเก็บเฉพาะฟิลด์ที่จำเป็นก่อนส่งให้ Frontend

---

## 3. Recommended Tech Stack & Security

เลือก Stack ที่เป็น **TypeScript ทั้งระบบ (End-to-end Type Safety)** รันบน Free Tier ได้ทั้งหมด:

| Layer | Technology | เหตุผล |
| :--- | :--- | :--- |
| **Frontend & BFF** | **Next.js (App Router) + TypeScript** | รวมทั้ง UI และ API Route ไว้ในโปรเจกต์เดียว ทำ SSR/Caching ได้ดี |
| **Styling & UI** | **Tailwind CSS + shadcn/ui** | สร้าง UI สไตล์ Dark Space / Modern Dashboard ได้ไวและคลีน |
| **Charts** | **Recharts** | ทำงานเข้ากับ React ดีมาก ทำ Scatter Plot / Bar Chart ได้สวย |
| **Database** | **Supabase (PostgreSQL)** | Free Tier ใจดี ใช้เก็บข้อมูลที่ Cache ไว้ และรองรับ Auth ในเฟส 2 |
| **ORM** | **Prisma** หรือ **Drizzle ORM** | ช่วยทำ Type-safe query และจัดการ Migration ง่าย |
| **Validation** | **Zod** | ตรวจเช็กความถูกต้องของ JSON ที่ได้จาก NASA API และ Query Params |
| **Deployment** | **Vercel (Free Tier)** | Deploy ง่าย รองรับ Next.js และ Cron Job เต็มรูปแบบ |

### แนวทางด้าน Security
* **Environment Variables:** เก็บ `NASA_API_KEY` และ `DATABASE_URL` ไว้ฝั่ง Server เท่านั้น ห้ามใช้ prefix `NEXT_PUBLIC_`
* **No Auth in MVP:** เป็น Public Dashboard เพื่อลด Attack Surface และให้ผู้เข้าชม/ผู้สัมภาษณ์งานเข้าดูได้ทันที
* **Input Sanitization & Rate Limiting:** ใช้ Zod ตรวจสอบ `start_date` และ `end_date` บน API Endpoint เพื่อป้องกันการยิงขอช่วงเวลายาวเกินไป (NASA จำกัดไม่เกิน 7 วันต่อ Request)

---

## 4. Database Schema & API Design

### ER Diagram (Mermaid.js)

```mermaid
erDiagram
    ASTEROIDS {
        string id PK "NASA Neo Reference ID"
        string name "ชื่อดาวเคราะห์น้อย"
        float diameter_min_m "เส้นผ่านศูนย์กลางต่ำสุด (เมตร)"
        float diameter_max_m "เส้นผ่านศูนย์กลางสูงสุด (เมตร)"
        boolean is_hazardous "อาจเป็นอันตรายหรือไม่"
        string nasa_jpl_url "ลิงก์ข้อมูลทางการ"
        timestamp updated_at "เวลาอัปเดตล่าสุด"
    }

    CLOSE_APPROACHES {
        uuid id PK
        string asteroid_id FK
        date approach_date "วันที่โคจรเข้าใกล้"
        float velocity_km_h "ความเร็ว (km/h)"
        float miss_distance_km "ระยะห่างจากโลก (km)"
        string orbiting_body "เช่น Earth"
    }

    SYNC_LOGS {
        uuid id PK
        date start_date "ช่วงวันที่ดึงข้อมูล"
        date end_date
        timestamp synced_at "เวลาที่ Cache ล่าสุด"
        int total_records "จำนวนรายการที่ได้"
    }

    ASTEROIDS ||--o{ CLOSE_APPROACHES : has
```

### API Endpoints หลัก (Internal BFF)

#### `GET /api/asteroids?start=YYYY-MM-DD&end=YYYY-MM-DD&hazardous=true|false&sort=distance|size|velocity`
* **หน้าที่:** เช็ก `SYNC_LOGS` ว่ามีข้อมูลช่วงวันดังกล่าวที่อัปเดตไม่เกิน 6 ชั่วโมงหรือไม่ ถ้าไม่มีให้ดึงจาก NASA NeoWs (`https://api.nasa.gov/neo/rest/v1/feed`), Normalize, Upsert ลง DB แล้วส่งกลับ
* **Response ตัวอย่าง:**
```json
{
  "meta": {
    "total": 42,
    "hazardousCount": 3,
    "cachedAt": "2026-12-28T07:00:00Z"
  },
  "data": [
    {
      "id": "2001234",
      "name": "(2026 AB1)",
      "diameterMaxM": 145.2,
      "velocityKmH": 48200.5,
      "missDistanceKm": 1850000.0,
      "isHazardous": true,
      "approachDate": "2026-12-28"
    }
  ]
}
```

#### `GET /api/asteroids/[id]`
* **หน้าที่:** ดึงข้อมูลละเอียดและประวัติการโคจรเข้าใกล้ทั้งหมดของดาวเคราะห์น้อยดวงนั้น

---

## 5. Project Structure & Actionable Roadmap

### Folder Structure
```text
asteroid-tracker/
├── prisma/
│   └── schema.prisma           # Database schema
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── asteroids/
│   │   │       ├── route.ts    # GET list + cache logic
│   │   │       └── [id]/route.ts
│   │   ├── layout.tsx
│   │   └── page.tsx            # Main Dashboard
│   ├── components/
│   │   ├── ui/                 # shadcn/ui components
│   │   ├── dashboard/
│   │   │   ├── summary-cards.tsx
│   │   │   ├── scatter-chart.tsx
│   │   │   ├── asteroid-table.tsx
│   │   │   └── detail-drawer.tsx
│   ├── lib/
│   │   ├── nasa-client.ts      # Wrapper เรียก NASA NeoWs API + Zod parse
│   │   ├── db.ts               # Prisma client singleton
│   │   └── utils.ts            # Format ตัวเลข, แปลงหน่วยเทียบขนาด
│   └── types/
│       └── asteroid.ts
├── .env.example
└── next.config.ts
```

### Step-by-step Roadmap
1. **Milestone 1: Setup & NASA API Verification**
   * ขอ API Key ฟรีที่ `api.nasa.gov`
   * ขึ้นโปรเจกต์ Next.js + Tailwind + shadcn/ui
   * เขียน `src/lib/nasa-client.ts` ทดสอบดึง JSON และใช้ Zod validate ข้อมูลจริง
2. **Milestone 2: Database & Caching Layer**
   * สร้างโปรเจกต์ฟรีบน Supabase และเชื่อม Prisma
   * เขียน API Route `/api/asteroids` ให้ทำ Read-Through Cache (เช็กก่อนยิง NASA)
3. **Milestone 3: Core Dashboard UI**
   * สร้างหน้า Dashboard แบบ Dark Theme: Summary Cards, Filter Bar และ Data Table
   * เชื่อมต่อ State ของตัวกรองกับ Query Params บน URL (แชร์ลิงก์ Filter ได้)
4. **Milestone 4: Visualization & Detail View**
   * เพิ่มกราฟ Scatter Plot (ความเร็ว vs ระยะห่าง) ด้วย Recharts
   * เพิ่ม Drawer/Modal แสดงรายละเอียดเมื่อคลิกแถวในตาราง
5. **Milestone 5: Polish & Portfolio Deployment**
   * จัดการ Loading Skeleton, Empty State และ Error State (เผื่อ NASA API ล่ม)
   * เขียน `README.md` พร้อมใส่ Architecture Diagram (Mermaid) และ Deploy ขึ้น Vercel
