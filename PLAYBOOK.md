# Playbook: ทำคู่มือการใช้งาน Muze Store (แบบเดียวกับคู่มือ AXONS AEGIS)

**ตัวอย่างที่ต้องทำให้ได้แบบนี้:** https://aegis-user-manual.vercel.app

คู่มือ AXONS เป็นเว็บหน้าเดียว มี sidebar, ค้นหาได้, 21 บท, ภาพหน้าจอแบบ step-by-step ราว 370 ภาพ
และมี PDF ทั้งเล่ม, PDF ตาม role (Admin / Builder / Approver / Tester) และ PDF รายบท

ของเราทำคู่มือให้ **Muze Store** (https://appstore.muze.co.th ซึ่งเป็น AEGIS ของ Muze เอง) และ **เอาคู่มือขึ้นเป็น app
ใน Muze Store เอง** ไม่ใช่ Vercel เหตุผลที่ทำคู่มือแบบนี้คือ
ผู้ใช้บอกว่าคู่มือแบบ text อย่างเดียวทำตามไม่ได้ **เขาอยากเห็นทุกขั้นตอน** ดังนั้นงานนี้วัดกันที่ภาพ:
คมชัด, crop เฉพาะส่วนที่ต้องดู, มีกรอบแดงและตัวเลขชี้ปุ่มที่ต้องกด

---

## 1. ของที่ได้รับ

| ไฟล์ | คืออะไร |
|---|---|
| `aegis-source-main-c491af80-2026-12-17.zip` | source code AEGIS ล่าสุด (branch `main` = สิ่งที่ Muze รันอยู่) **AEGIS 22.14.0, Builder Kit 25.5.0** ใช้ดูว่า UI จริงเป็นอย่างไรและเปิด store จำลองในเครื่อง |
| `aegis-manual-starter/` | ชุดเครื่องมือทำคู่มือ ยกมาจากคู่มือ AXONS แล้วปรับให้ใช้กับ AEGIS ได้ |

ข้างใน `aegis-manual-starter/`:

| Path | ใช้ทำอะไร |
|---|---|
| `PLAYBOOK.md` | ไฟล์นี้ |
| `manual/BRIEF.md` | **กติกาการเขียนและการถ่ายภาพ** ส่งไฟล์นี้ให้ AI agent ทุกครั้งที่เริ่มบทใหม่ |
| `manual/shell-before.html`, `shell-after.html` | โครงหน้าเว็บ: header, sidebar, CSS, search, lightbox, สารบัญ |
| `manual/pages/<id>.html` | เนื้อหาแต่ละบท (ตอนนี้ว่าง: น้องเขียนลงที่นี่) |
| `manual/img/<id>/*.webp` | ภาพหน้าจอของแต่ละบท |
| `manual/shots/<id>/*.mjs` | script ที่ถ่ายภาพของแต่ละบท (ถ่ายใหม่ได้ทุกเมื่อที่ UI เปลี่ยน) |
| `manual/build.py` | ประกอบทุกบท ได้ 2 ชุด: `manual/site/` (ไว้ดูตัวอย่าง, QA, ทำ PDF) และ `manual/app/` (ชุดที่เอาขึ้น Muze Store) |
| `manual/qa.py` | ตรวจ link เสีย, ภาพไม่มี alt/ขนาด, คำต้องห้าม (`§`, `localhost`, `TODO` …) |
| `tools/up.sh` | เปิด store จำลองพร้อมข้อมูลตัวอย่าง (seed) ที่ port ที่กำหนด ตั้งชื่อ "Muze Store" และใส่โลโก้ Muze ให้ |
| `brand/` | โลโก้และ favicon ของ Muze Store (ดึงมาจาก appstore.muze.co.th) |
| `tools/stack.sh` | ตัวที่ `up.sh` เรียก (คือ `scripts/dev-local.sh` ของ AEGIS ที่เลือก port ได้) |
| `tools/shot.mjs` | helper ถ่ายภาพ: viewport 1280×800 ความละเอียด 2x, กรอบแดง, ตัวเลข, spotlight, บันทึกเป็น WebP |
| `tools/make-pdf.mjs`, `print.css`, `pdf-find.swift` | สร้าง PDF ทั้งเล่ม + ตาม role + รายบท (ใส่เลขหน้าในสารบัญให้ด้วย ต้องใช้ Mac) |
| `reference-axons/pages/` | **คู่มือ AXONS ทั้ง 21 บท** ใช้ดูโครงสร้าง น้ำเสียง และระดับความละเอียด |
| `reference-axons/shots/` | script ถ่ายภาพจริงของคู่มือ AXONS ใช้เป็นตัวอย่างเขียน script |
| `reference-axons/BRIEF-axons.md` | brief ฉบับที่ใช้ทำคู่มือ AXONS |

> AXONS คือ AEGIS ที่ fork ไปทำให้ลูกค้ารายหนึ่งตั้งแต่เวอร์ชันเก่า ฟีเจอร์และชื่อเมนูหลายอย่างต่างจาก AEGIS
> ตัวปัจจุบันแล้ว **ห้ามลอกเนื้อหา AXONS มาโดยไม่ตรวจกับ store จริง**

---

## 2. ข้อตกลงของคู่มือนี้ (ตกลงแล้ว 17 ธ.ค. 2026)

คู่มือ AXONS เขียนให้ store ของลูกค้า ของเราเขียนให้ store ของ Muze เอง จึงต่างกันหลายจุด
รายละเอียดฉบับเต็มอยู่ในหัวข้อ "Store decisions" ของ `manual/BRIEF.md`

| เรื่อง | ของเรา (Muze Store) | ต่างจาก AXONS อย่างไร |
|---|---|---|
| คู่มือของใคร | Muze Store (https://appstore.muze.co.th) | AXONS เขียนให้ store ของลูกค้า |
| Sign in | พนักงานใช้ **Google account `@muze.co.th`**; คนนอก (external user) ใช้ **email + password** (อาจมีรหัส 6 หลักส่งมาทาง email ด้วย) เขียนทั้งสองแบบ | AXONS ใช้ AXONS One (Microsoft) |
| Google Workspace (Drive, Sheets, Picker) | **เขียน** เพราะเป็นส่วนหนึ่งของ product | AXONS ซ่อน (ข้ามส่วนนี้ในคู่มือ AXONS ที่ใช้เป็นตัวอย่าง) |
| AI | **เขียน** และเรียกหน่วยว่า **credits** ตามที่ store แสดง | AXONS ไม่พูดเรื่องเครดิต |
| ฟีเจอร์ตาม licence | เขียนทุกฟีเจอร์ที่ store จำลองแสดง **ไม่พูดเรื่อง plan / licence / package เลย** | เหมือน AXONS |
| ชื่อ store และโลโก้ในภาพ | **Muze Store** + โลโก้ Muze (`up.sh` ตั้งให้แล้ว) | AXONS AEGIS |
| คู่มืออยู่ที่ไหน | **เป็น app ใน Muze Store** (หัวข้อ 8) | AXONS ขึ้น Vercel |

## 3. Setup เครื่อง (ครั้งเดียว)

ต้องมี: macOS, Node 22, pnpm, Python 3, Xcode command line tools (ใช้ `swiftc` ตอนทำ PDF)

```bash
cd ~/Desktop && unzip aegis-source-main-c491af80-2026-12-17.zip
```

```bash
cd ~/Desktop/aegis-source && pnpm install && pnpm --filter @appstore/shared build && pnpm --filter @appstore/auth build
```

```bash
cd ~/Desktop/aegis-manual-starter && npm install && npx playwright install chromium
```

เปิด store จำลอง (port 4400; console = 4402, hosted apps = 4401, API = 4400):

```bash
REPO=~/Desktop/aegis-source bash ~/Desktop/aegis-manual-starter/tools/up.sh 4400
```

เปิด http://localhost:4402 ใน browser ได้เลย (header จะขึ้นชื่อ Muze Store พร้อมโลโก้) รันคำสั่งเดิมซ้ำเมื่อไหร่ store จะกลับเป็นข้อมูลตั้งต้น
ถ้าแบ่งงานหลายคนหรือหลาย agent ให้ **แต่ละคนใช้ port ของตัวเอง** (4400, 4500, 4600 …) จะได้ไม่เหยียบข้อมูลกัน

ข้อมูลตัวอย่างใน store: ทีม Finance/Operations, สมาชิก, 11 app ครบทุกสถานะ (live, มี update บน Staging,
รอ review, ถูกขอแก้, draft) รายละเอียดใน `aegis-source/scripts/seed/README.md`

Persona (ไม่ต้องใช้ password, helper sign in ให้):

| Email | Role |
|---|---|
| `picha@muze.co.th` | super admin + builder ของทุก app |
| `kasidid@muze.co.th` | admin |
| `somchai@muze.co.th` | member ทีม Finance (ใช้เป็น builder ที่ไม่ใช่ admin) |
| `nok@muze.co.th` | member ทีม Operations |
| `ploy@`, `anong@`, `hr@`, `it@` | member ทั่วไป |

**ถ่ายแต่ละหน้าด้วย role ที่บทนั้นพูดถึง** เช่น บทของ builder ห้ามมีเมนู Admin โผล่ในภาพ

---

## 4. วางโครงบท

เริ่มจาก 21 บทของ AXONS แล้วเทียบกับเมนูจริงของ AEGIS (sidebar ของ console มี: My Apps, Create App,
Overview, Insights, App Settings, Members, Store Settings, App Patches, Store Activity, Privacy,
Integrations) และกับ `aegis-source/docs/feature-catalogue.md`

ร่างตั้งต้น (ตรวจกับ store จริงก่อนใช้):

| กลุ่ม | บท (id) | หมายเหตุ |
|---|---|---|
| Getting started | `about` | AEGIS คืออะไร, role, วงจรชีวิต app |
| ใช้งาน Store | `signin`, `store`, `account` | `signin` เขียนทั้ง Google (พนักงาน) และ email + password (คนนอก) |
| สร้าง App | `build-start`, `kit-start`, `kit-workflow`, `app-page`, `advanced`, `capabilities` | |
| Builder Kit | `kit-reference` | |
| Admin | `admin-overview`, `admin-apps`, `members`, `reviews`, `settings`, `integrations`, `datasets`, `extensions` | |
| ที่ AXONS ไม่มีหรือมีน้อย (พิจารณาเพิ่ม) | Insights, App Patches, Store Activity, Privacy, Arsenals, Assistant connector, External users / public apps, Teams + admin roles | ดู `docs/training/admin-handbook.html`, `arsenals-handbook.html`, `assistant-connector.md` |
| Reference | `reference` | Limit, FAQ, Glossary |

ถ้าเพิ่ม/ลด/เปลี่ยนชื่อบท ต้องแก้ **4 ที่ให้ตรงกัน**:

1. `manual/build.py` → `ORDER`
2. `manual/shell-before.html` → sidebar (บรรทัดที่มี `<div class="sec" data-tab=…>`)
3. `manual/shell-after.html` → `var PAGES={…}` (ชื่อบท, กลุ่ม, breadcrumb)
4. `tools/make-pdf.mjs` → `PARTS` (สารบัญ PDF) และ `ROLES` (บทที่อยู่ใน PDF ของแต่ละ role)
   รวมถึง `SIGNIN` ที่ตอนนี้ยังอ้างหัวข้อของ AXONS (`signin-axons`) อยู่ (แก้เฉพาะถ้าจะทำ PDF)

ทำส่วนนี้ให้เสร็จก่อน แล้วค่อยแจกบทให้คนหรือ agent เขียน

---

## 5. ขั้นตอนทำทีละบท

ทำซ้ำแบบนี้ทุกบท:

1. **อ่านของจริงก่อน**: บทเดียวกันใน `reference-axons/pages/` (ดูโครง), code ของหน้านั้นใน
   `aegis-source/packages/console-web/src/`, rule ของ feature ใน `aegis-source/.claude/rules/`
2. **เดิน flow จริงบน store จำลอง** ด้วย persona ที่ถูก role จดทุกปุ่ม ทุก dialog ทุกข้อความ error
3. **เขียน shot script** ใน `manual/shots/<id>/` (ดูตัวอย่างใน `reference-axons/shots/`) แล้วรัน:

   ```bash
   cd ~/Desktop/aegis-manual-starter && node manual/shots/build-start/01-create.mjs
   ```

4. **เขียนหน้า** `manual/pages/<id>.html` ตาม markup ใน `BRIEF.md`
5. **Build + QA**:

   ```bash
   cd ~/Desktop/aegis-manual-starter && python3 manual/build.py && python3 manual/qa.py
   ```

6. **เปิดดู** `manual/site/index.html#<id>` ทั้งจอ desktop และจอมือถือ (ย่อหน้าต่างให้แคบ ~390 px)
7. **ดูภาพทุกภาพด้วยตาตัวเอง** (ข้อ 7 ด้านล่าง) แล้วส่งให้พี่ review

### ใช้ Claude Code ช่วย

คู่มือ AXONS เขียนด้วย Claude Code แบ่งเป็นหลาย writer ทำพร้อมกัน วิธีที่ได้ผล:

- เปิด Claude Code ใน folder `aegis-manual-starter`
- prompt แรก: ให้อ่าน `manual/BRIEF.md` ทั้งไฟล์ แล้วบอกว่า "บทของคุณคือ `<id>`, store ของคุณคือ BASE `<port>`,
  REPO คือ `~/Desktop/aegis-source`"
- ทำทีละ 1–3 บทต่อ session; บทใหญ่ (`app-page`, `members`, `reviews`) ทำบทเดียวพอ
- **อย่าเชื่อ agent ว่า "ตรวจแล้ว"** เปิดภาพดูเองทุกภาพ และลองกดตามคู่มือบน store จริงอย่างน้อยหนึ่งรอบ
- ห้ามให้ agent แก้ code ใน `aegis-source` ถ้าเจอ bug ให้จดไว้แล้วแจ้งพี่

---

## 6. กติกาการเขียน

- ภาษาไทย ใช้คำภาษาอังกฤษสำหรับคำของ product/UI (app, store, admin, builder, sign in, Staging, go-live …)
- ทุก label ที่อยู่บนจอใส่ใน `<span class="ui">…</span>` **สะกดตรงกับจอทุกตัวอักษร** (ตัวเล็กตัวใหญ่ด้วย)
- สั้น ตรง บอกว่าต้องทำอะไรและจะเกิดอะไรขึ้น ไม่ขายของ ไม่ใช้คำกำกวม
- **ห้าม** มี `§`, ชื่อไฟล์หรือ code ภายใน (`.appstore/…`, `AppStore.…`), env variable
- ไม่เขียนแบบ "อาจจะไม่…", "บางครั้งอาจ…" ถ้ามีข้อจำกัดให้บอกตัวเลขหรือเงื่อนไขให้ชัด
- แต่ละขั้น = หนึ่ง action + หนึ่งภาพ
- ทุกบทเปิดด้วย `p.lede` (บทนี้สำหรับใคร ทำอะไรได้) และ `div.tags` (เมนูที่ต้องไป + role ที่เห็นหน้านี้)
- heading id ห้ามซ้ำทั้งเล่ม ใส่ prefix เป็น id ของบท (เช่น `members-add`)

---

## 7. กติกาการถ่ายภาพ (หัวใจของงาน)

1. **Crop เฉพาะส่วนที่สำคัญ** คอลัมน์เนื้อหากว้าง 760 px ภาพกว้าง 560–900 px จะอ่านได้ชัด
   ใช้ภาพเต็มจอ 1280 เฉพาะภาพ "ทัวร์หน้าจอ" ที่มีตัวเลขกำกับแต่ละส่วน ห้ามย่อ viewport ให้ภาพพอดี ให้ crop แทน
2. **กรอบแดงล้อมสิ่งที่ต้องกดหรือต้องอ่าน** + ตัวเลข เรียงตามลำดับที่ข้อความอธิบาย
   ขั้นที่บอก "กดตรงนี้" ใช้ `dim: true` (หรี่ส่วนอื่น) label ภาษาไทยบนกรอบใส่เฉพาะเมื่อช่วยจริง และต้องไม่หลุดขอบภาพ
3. **หนึ่ง action ต่อหนึ่งภาพ** ถ่ายสถานะก่อนกด แล้วถ่ายผลลัพธ์ (dialog ที่เปิด, toast ว่าบันทึกแล้ว, status ใหม่)
4. **ตรวจทุกภาพ**: คม, กรอบอยู่ถูกที่, ไม่มีอะไรโดนตัด, ไม่มี "Loading…", ไม่มีของ dev หลุดมา
   (กล่อง dev sign-in, `localhost`, stack trace, error ที่เราทำพลาดเอง) ไม่ผ่านให้ถ่ายใหม่
5. Light theme เท่านั้น ไฟล์ละไม่เกิน ~350 KB (WebP ปกติ 40–200 KB)
6. `<img>` ต้องมี `width`/`height` (ขนาด CSS px ที่ `capture()` พิมพ์ออกมา) และ `alt` ภาษาไทย
   บอกว่าภาพแสดงอะไรและกรอบล้อมอะไร
7. สิ่งที่ store จำลองแสดงไม่ได้ (หน้า sign-in ของ Google จริง, email จริง, หน้าแชตของ AI agent)
   ให้อธิบายด้วยข้อความ หรือใช้กล่อง `div.prompt` / `<pre>` ถ้าต้องการภาพหน้า sign-in จริง ถ่ายหน้า
   https://appstore.muze.co.th ตอน **ยังไม่ได้ sign in** ได้ **ห้าม sign in ระบบจริงหรือพิมพ์ password เพื่อถ่ายภาพ**

---

## 8. Build และเอาขึ้น Muze Store

### Build + QA

```bash
cd ~/Desktop/aegis-manual-starter && python3 manual/build.py && python3 manual/qa.py
```

`qa.py` ต้องรายงาน `broken links: none`, `img missing attrs: none`, `forbidden text counts: none`

`build.py` เขียน 2 ชุด:

- `manual/site/` เว็บหน้าเดียวที่รวมทุกบท ใช้เปิดดูในเครื่อง, ตรวจ QA และทำ PDF
- `manual/app/` **ชุดที่เอาขึ้น Muze Store** แยกไว้เพราะ Muze Store มีกติกา 2 ข้อที่เว็บแบบ AXONS ไม่ผ่าน:
  - **ไฟล์ `.html` / `.js` / `.css` ห้ามเกิน 1,500 บรรทัด** ถ้ารวมทุกบทเป็นไฟล์เดียวจะยาวหลายพันบรรทัด
    `app/index.html` จึงมีแค่โครงหน้า (~530 บรรทัด) และแต่ละบทแยกเป็น `app/pages/<id>.html` ที่โหลดตอนเปิดหน้า
    (ถ้าบทไหนยาวเกิน 1,500 บรรทัด ให้แยกเป็น 2 บท)
  - **app ทั้งหมดต้องไม่เกิน 40 MB** ภาพของ AXONS ทั้งเล่มประมาณ 19 MB ผ่าน แต่ PDF รวมกันประมาณ 73 MB
    จึง **ไม่ใส่ PDF ใน app** (`app/` ไม่มีปุ่ม PDF) ถ้าจะทำ PDF ให้ถามพี่ก่อนว่าจะเก็บไว้ที่ไหน

`build.py` จะ error ถ้าบทไหนเกิน 1,500 บรรทัด หรือ `app/` ใหญ่เกิน 38 MB

ทดลองเปิด `app/` ในเครื่องก่อนส่ง (ต้องเปิดผ่าน server เพราะหน้าโหลดบทด้วย `fetch`):

```bash
cd ~/Desktop/aegis-manual-starter/manual && python3 -m http.server 8765
```

แล้วเปิด http://127.0.0.1:8765/app/ ลองกด sidebar และค้นหา

### เอาขึ้นเป็น app ใน Muze Store (ครั้งแรก)

1. ไปที่ https://appstore.muze.co.th → Console → **Create App** ตั้งชื่อเช่น "AEGIS Manual" (slug แนะนำ
   `aegis-manual` ถ้าใช้ slug อื่น ให้แก้ `ONLINE` ใน `tools/make-pdf.mjs` ด้วย)
2. ในหน้า app กด **Download the kit** แล้วแตก zip ไว้ใน folder ใหม่ ทำตามหน้า **Get started** ของ app
   (ต้องรัน `update` ของ kit ก่อน และให้ AI agent อ่าน `AGENTS.md` ของ kit)
3. copy ของใน `manual/app/` (`index.html`, `pages/`, `img/`) ไปทับที่ root ของ working copy
   **ไฟล์อื่นของ kit (`lib/`, `.appstore/`, `scripts/`, `AGENTS.md` …) ห้ามลบ**
4. ให้ AI agent ใน working copy ทำตามขั้นตอนของ kit: preview, ประกาศข้อมูลส่วนบุคคล (คู่มือไม่เก็บข้อมูลใคร),
   เขียน change notes แล้ว submit ขึ้น Staging
5. เปิดดูบน Staging (`https://apps-staging.muze.co.th/<slug>/`) ให้พี่ดู
6. **Request go-live เฉพาะเมื่อพี่ OK แล้ว** ตอนขอ go-live ให้เลือกคนที่เห็น app เป็นพนักงาน Muze ทุกคน
   แล้วรอ admin approve คู่มือจะอยู่ที่ `https://apps.muze.co.th/<slug>/`

### อัปเดตรอบต่อไป

แก้ใน `manual/` → `build.py` → copy `manual/app/` ไปทับใน working copy เดิม → submit → ขอ go-live
**แก้เนื้อหาที่ `manual/pages/` เสมอ** ไฟล์ใน working copy เป็นผลลัพธ์ที่ถูกเขียนทับทุกรอบ

### PDF (ถ้าพี่ขอ)

```bash
cd ~/Desktop/aegis-manual-starter && node tools/make-pdf.mjs
```

(ราว 30 วินาที ได้ PDF ใน `manual/site/pdf/`; ทำเฉพาะบางบทได้ เช่น `node tools/make-pdf.mjs reviews,role:admin`)
link ใน PDF ที่อ้างถึงบทที่ไม่อยู่ในเล่มจะชี้ไปที่ app คู่มือบน Muze Store

## 9. Checklist ก่อนส่งแต่ละบท

- [ ] ทุกหน้าจอ แท็บ ปุ่ม dialog ในบทนี้ถูกอธิบายครบ
- [ ] ทุก task ที่ role นั้นทำในหน้านี้มีขั้นตอน + ภาพ
- [ ] label ทุกตัวตรงกับจอ (ไม่ใช่ตรงกับคู่มือ AXONS)
- [ ] ถ่ายด้วย persona ที่ถูก role
- [ ] เปิดดูภาพทุกภาพแล้ว
- [ ] `build.py` และ `qa.py` ผ่าน (ไม่มีบทเกิน 1,500 บรรทัด, `app/` ไม่เกิน 38 MB)
- [ ] ดูบน desktop และมือถือแล้ว layout ไม่พัง
- [ ] ไม่มีคำว่า AXONS, AXONS One หรือ plan/licence หลุดมาจากคู่มือตัวอย่าง
- [ ] ลองทำตามคู่มือบน store จำลองหนึ่งรอบแล้วทำได้จริง
- [ ] จดไว้: ประโยคที่ยืนยันไม่ได้, bug ที่เจอ

---

## 10. บทเรียนจากการทำคู่มือ AXONS

- ภาพ UAT รอบก่อนถูกติว่า **เบลอ** จึงถ่ายที่ 2x แล้ว crop แทนการย่อ อย่าย้อนกลับไปใช้ screenshot ทั้งจอแล้วย่อ
- คู่มือเก่าเขียนไว้ก่อนหน้า ~500 commit เนื้อหาผิดไปเยอะ ทุกประโยคต้องตรวจกับ code และจอจริง
- บทที่ต้องใช้ข้อมูลเฉพาะ (เช่น app ที่สร้างเอง, คิว review) ให้แยก store คนละ port และเก็บขั้นตอนสร้างข้อมูลไว้ใน
  `manual/shots/<id>/` จะถ่ายซ้ำได้เมื่อ UI เปลี่ยน
- ภาพที่มีข้อมูลเปลี่ยนตามเวลา (วันที่, "N days ago") ถ่ายซ้ำแล้วจะไม่เหมือนเดิม ไม่ต้องตกใจ
- PDF: Chromium ฝัง WebP แบบ lossless ทำให้ไฟล์ใหญ่ ~70 MB สคริปต์จึงแปลงภาพเป็น JPEG ก่อน (cache ใน `tools/.cache/`)

## 11. เมื่อ AEGIS ออกเวอร์ชันใหม่

1. ขอ zip source ใหม่ แล้วดูว่าเปลี่ยนอะไรตั้งแต่ commit ที่คู่มือใช้ (`git log c491af80..main` ทำได้ใน repo จริง)
2. แก้บทที่ได้รับผล รัน shot script ของบทนั้นใหม่ (นี่คือเหตุผลที่ต้องเก็บ script ไว้)
3. แก้เลขเวอร์ชันใน `BRIEF.md` และในบท `about`
4. build แล้วเอาขึ้น Muze Store ตามหัวข้อ 8 "อัปเดตรอบต่อไป"
