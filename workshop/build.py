#!/usr/bin/env python3
"""Workshop Day site for an AEGIS Store customer, in the user manual's design.
Uses the manual's shell + screenshots. Writes ../manual/workshop/index.html (+ architecture.html)
so it is served next to the manual (img paths ../img/...).
Change COMPANY / DOMAIN / SIGNIN below for the real customer, then: python3 workshop/build.py"""
import json, os, re, shutil
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
MAN = os.path.join(H, "..", "manual")
OUTD = os.path.join(MAN, "workshop")
COMPANY = "บริษัทของคุณ"          # e.g. "ABC Co., Ltd."
DOMAIN = "company.co.th"          # their real domain
SIGNIN = "บัญชี Google ของบริษัท"   # or "บัญชี Microsoft ของบริษัท"
M = os.environ.get("WS_MANUAL", "../site/index.html")  # the full manual
IMGP = os.environ.get("WS_IMG", "../img/")

def shot(path, alt, cap=""):
    w, h = Image.open(os.path.join(MAN, "img", path + ".webp")).size
    c = f"<figcaption>{cap}</figcaption>" if cap else ""
    return f'<figure class="shot"><img width="{w//2}" height="{h//2}" src="{IMGP}{path}.webp" alt="{alt}" loading="lazy">{c}</figure>'
def more(*links): return '<div class="note tip"><b>อ่านเพิ่มในคู่มือ</b><p>' + " · ".join(f'<a href="{M}#{a}">{t}</a>' for a, t in links) + "</p></div>"
def prompt(t): return f'<div class="prompt">{t}</div>'

P = []
def page(pid, sec, title, html): P.append((pid, sec, title, html))

page("home", "start", "หน้าแรก", f"""
<p class="lede">คู่มือวัน workshop ของ {COMPANY}: สร้าง app แรกด้วย AI ตั้งแต่ sign in จนขอขึ้นใช้งานจริง ทำตามทีละหน้า</p>
<h2 id="home-path">วันนี้ทำอะไร</h2>
<div class="flow" role="list">
  <div class="fs" role="listitem"><b>1 Sign in</b><span>เข้า store</span></div><div class="ar" aria-hidden="true">→</div>
  <div class="fs" role="listitem"><b>2 สร้าง app</b><span>ตั้งชื่อใน Console</span></div><div class="ar" aria-hidden="true">→</div>
  <div class="fs hl" role="listitem"><b>3 ให้ AI เขียน</b><span>พิมพ์บอกเป็นภาษาไทย</span></div><div class="ar" aria-hidden="true">→</div>
  <div class="fs" role="listitem"><b>4 ส่ง + ทดสอบ</b><span>ขึ้น Staging</span></div><div class="ar" aria-hidden="true">→</div>
  <div class="fs hl" role="listitem"><b>5 ขอ go-live</b><span>admin อนุมัติ</span></div>
</div>
<h2 id="home-who">เริ่มตรงไหน</h2>
<div class="cards home">
  <a class="card" href="#prepare"><span class="role u">ก่อนวันงาน</span><h3>เตรียมเครื่อง</h3><p>สิ่งที่ต้องมีในเครื่องก่อนมา workshop</p><span class="more">เช็กลิสต์ →</span></a>
  <a class="card" href="#step-signin"><span class="role b">ผู้เข้าร่วม</span><h3>เริ่ม workshop</h3><p>ทำตาม 5 ขั้นในวันงาน</p><span class="more">ขั้นที่ 1 →</span></a>
  <a class="card" href="#prompts"><span class="role b">ผู้เข้าร่วม</span><h3>ไอเดีย app + คำสั่ง</h3><p>คัดลอกไปพิมพ์ให้ AI ได้เลย</p><span class="more">ดูไอเดีย →</span></a>
  <a class="card" href="#admin"><span class="role a">admin</span><h3>สำหรับผู้จัด / admin</h3><p>ตั้งค่า store ก่อนวันงาน และงานอนุมัติ</p><span class="more">เตรียม store →</span></a>
  <a class="card" href="#help"><span class="role u">ทุกคน</span><h3>ติดปัญหา</h3><p>อาการที่เจอบ่อยและวิธีแก้</p><span class="more">ดูวิธีแก้ →</span></a>
  <a class="card" href="#it"><span class="role a">IT</span><h3>สำหรับทีม IT</h3><p>ระบบอยู่ที่ไหน ข้อมูลเก็บยังไง ปลอดภัยไหม</p><span class="more">อ่าน →</span></a>
</div>
""")

page("prepare", "start", "ก่อนวันงาน: เตรียมเครื่อง", f"""
<p class="lede">ทำให้เสร็จก่อนวันงาน วันจริงจะได้เริ่มสร้าง app ได้ทันที</p>
<ol class="steps">
  <li><b>Notebook ของตัวเอง</b> Mac หรือ Windows ต่อ internet ได้</li>
  <li><b>บัญชีของบริษัท</b> sign in ด้วย{SIGNIN} ต้องอยู่ในรายชื่อสมาชิกของ store (admin เพิ่มให้)</li>
  <li><b>ติดตั้ง Node.js รุ่น 18 ขึ้นไป</b> ดาวน์โหลดจาก nodejs.org เช็กด้วยคำสั่ง <code>node --version</code></li>
  <li><b>ติดตั้ง AI coding agent หนึ่งตัว</b> เช่น Claude Code, Google Antigravity, Cursor หรือ Codex พร้อม sign in บัญชีของ agent</li>
  <li><b>ลองเปิด</b> <code>appstore.{DOMAIN}</code> ใน browser ให้เห็นหน้า sign in</li>
</ol>
<div class="note warn"><b>ยังไม่มี AI agent</b><p>ขอ link ติดตั้งและบัญชีจาก admin ของ store ก่อนวันงาน</p></div>
""")

page("step-signin", "day", "1 · Sign in และเปิด Store", f"""
<p class="lede">เปิด <code>appstore.{DOMAIN}</code> แล้ว sign in ด้วย{SIGNIN}</p>
<ol class="steps">
  <li><b>เปิด store</b> แล้วกดปุ่ม sign in{shot("signin/google-01-card", "กล่อง sign in ของ AEGIS Store")}</li>
  <li><b>ยอมรับเงื่อนไขการใช้งาน</b> ครั้งแรกครั้งเดียว</li>
  <li><b>เห็นหน้า Store</b> ลองค้นและเปิด app ที่มีอยู่{shot("store/shelves", "หน้า Store แสดง app แบ่งเป็นหมวด")}</li>
</ol>
<div class="note"><b>เห็นข้อความว่าไม่มีสิทธิ์</b><p>บอกผู้จัดให้เพิ่มคุณเป็นสมาชิกของ store</p></div>
{more(("signin", "Sign in"), ("store", "Store"))}
""")

page("step-create", "day", "2 · สร้าง app", f"""
<p class="lede">ลงทะเบียน app ใน Console ใช้เวลา 1 นาที</p>
<ol class="steps">
  <li><b>กด Console</b> มุมขวาบน แล้วกด <span class="ui">Create App</span></li>
  <li><b>ตั้งชื่อ</b> ใน <span class="ui">App name</span> เช่น Equipment Loans · ช่อง <span class="ui">Short name</span> สร้างให้เอง{shot("build-start/create-name", "ฟอร์มตั้งชื่อ app และ short name")}</li>
  <li><b>เลือก team</b> แล้วกดสร้าง{shot("build-start/create-submit", "ปุ่มสร้าง app")}</li>
</ol>
<div class="note warn"><b>short name เปลี่ยนไม่ได้</b><p>เป็นที่อยู่ถาวรของ app ใช้ a–z, 0–9 และขีด (-) ส่วนชื่อที่แสดงแก้ได้ตลอด</p></div>
{more(("build-start", "เริ่มสร้าง app"))}
""")

page("step-build", "day", "3 · ให้ AI เขียน app", f"""
<p class="lede">โหลด kit เปิดใน AI agent แล้วพิมพ์บอกว่าอยากได้อะไร</p>
<ol class="steps">
  <li><b>กด Download the kit</b> ใน tab <span class="ui">Get started</span> ของ app{shot("build-start/app-get-started-chat", "tab Get started ของ app ที่มีปุ่ม Download the kit")}</li>
  <li><b>แตกไฟล์ zip</b> แล้วเปิดโฟลเดอร์ของ app ใน AI agent</li>
  <li><b>พิมพ์อะไรก็ได้</b> บรรทัดแรกที่ agent ตอบต้องเป็น<pre class="term">AEGIS builder kit · Equipment Loans · พร้อมแล้ว</pre></li>
  <li><b>บอกว่าอยากได้ app แบบไหน</b>{prompt("สร้าง app บันทึกการยืม-คืนอุปกรณ์สำนักงาน มีฟอร์มบันทึกว่าใครยืมอะไร คืนวันไหน และตารางของที่ยังไม่คืน กดปุ่ม \"คืนแล้ว\" เพื่อปิดรายการ")}</li>
  <li><b>ลองเปิดดู</b>{prompt("เปิด app ให้ดูในเบราว์เซอร์หน่อย")}{shot("kit-workflow/local-preview", "app เปิดบนเครื่องตัวเองใน browser")}ข้อมูลที่กรอกตอนนี้อยู่ในเครื่องคุณเท่านั้น</li>
  <li><b>แก้จนพอใจ</b> พิมพ์บอกต่อ เช่น "เพิ่มช่องเบอร์โทร" แล้ว reload หน้า</li>
</ol>
<div class="note"><b>ไม่เห็นบรรทัด "พร้อมแล้ว"</b><p>มักเปิดโฟลเดอร์สูงไปหนึ่งชั้น ให้เปิดโฟลเดอร์ข้างในที่มีไฟล์ของ app</p></div>
{more(("kit-start", "เริ่มใช้ Builder Kit"), ("kit-start-preview", "ลองเปิด app ในเครื่อง"))}
""")

page("step-submit", "day", "4 · ส่งขึ้นทดสอบ", f"""
<p class="lede">สั่ง agent ส่ง app store ตรวจ code อัตโนมัติ แล้วขึ้น Staging ให้ลองใช้</p>
<ol class="steps">
  <li><b>สั่งส่ง</b>{prompt("ส่ง app")}agent เตรียมบันทึกการเปลี่ยนแปลงให้ และขอ sign in ครั้งแรกครั้งเดียว</li>
  <li><b>รอตรวจ code</b> สถานะเป็น Scanning{shot("kit-workflow/scan-running", "สถานะกำลังตรวจ code")}</li>
  <li><b>ขึ้น Staging</b> กดเปิด version ทดสอบ{shot("kit-workflow/after-submit", "หน้า app หลังส่งสำเร็จ อยู่บน Staging")}</li>
  <li><b>ชวนเพื่อนลอง</b> เพิ่ม tester ใน tab <span class="ui">Testing</span> แล้วส่ง link ให้{shot("kit-workflow/testing-tab", "tab Testing สำหรับเพิ่ม tester")}</li>
</ol>
<div class="note warn"><b>ตรวจไม่ผ่าน</b><p>คัดลอกเหตุผลจากหน้า app ไปให้ agent พิมพ์ว่า "แก้ตามนี้แล้วส่งใหม่"</p></div>
{more(("kit-workflow-submit", "ส่งขึ้น Staging"), ("kit-workflow-testing", "ทดสอบบน Staging"))}
""")

page("step-golive", "day", "5 · ขอ go-live", f"""
<p class="lede">ทดสอบพอใจแล้ว ขอให้ admin อนุมัติขึ้นใช้งานจริง</p>
<ol class="steps">
  <li><b>กด Request go-live</b> ใน tab <span class="ui">Overview</span></li>
  <li><b>เลือกว่าใครเห็น app</b> Everyone (ทุกคนใน team) หรือ Handpicked (เลือกเอง){shot("app-page/golive-02-dialog", "หน้าต่าง Request go-live เลือกผู้เห็น app")}</li>
  <li><b>รอ admin อนุมัติ</b> ได้ email เมื่อ app live{shot("app-page/golive-03-requested", "สถานะ Go-live requested รอ admin")}</li>
</ol>
<div class="note tip"><b>เสร็จแล้ว</b><p>app ของคุณอยู่ใน Store ให้เพื่อนร่วมงานเปิดใช้ได้ อยากแก้ต่อ: แก้ในโฟลเดอร์เดิม แล้วทำขั้น 4–5 อีกครั้ง</p></div>
{more(("kit-workflow-golive", "ขอ go-live"), ("app-page", "App page"))}
""")

IDEAS = [
 ("ขอลา", "HR", "สร้าง app ขอลา พนักงานกรอกประเภทการลา วันที่ เหตุผล หัวหน้าเห็นรายการรออนุมัติ กดอนุมัติหรือไม่อนุมัติได้ และแต่ละคนดูประวัติการลาของตัวเองได้"),
 ("ยืม-คืนอุปกรณ์", "Admin", "สร้าง app บันทึกการยืม-คืนอุปกรณ์สำนักงาน มีฟอร์มบันทึกว่าใครยืมอะไร คืนวันไหน และตารางของที่ยังไม่คืน กดปุ่ม \"คืนแล้ว\" เพื่อปิดรายการ"),
 ("นับสต็อก", "คลังสินค้า", "สร้าง app นับสต็อก มีรายการสินค้า จำนวนคงเหลือ ปุ่มรับเข้าและเบิกออก แจ้งเตือนสีแดงเมื่อของต่ำกว่าจำนวนขั้นต่ำ และ export เป็น Excel ได้"),
 ("จองห้องประชุม", "ทุกแผนก", "สร้าง app จองห้องประชุม แสดงตารางรายสัปดาห์ของแต่ละห้อง เลือกช่วงเวลาที่ว่างแล้วจอง ห้ามจองซ้อน และยกเลิกการจองของตัวเองได้"),
 ("เบิกค่าใช้จ่าย", "บัญชี", "สร้าง app เบิกค่าใช้จ่าย กรอกรายการ จำนวนเงิน แนบรูปใบเสร็จ ฝ่ายบัญชีเห็นรายการรอตรวจ และสรุปยอดรายเดือนแยกตามแผนก"),
 ("แจ้งซ่อม", "อาคาร / IT", "สร้าง app แจ้งซ่อม กรอกปัญหา สถานที่ แนบรูป ทีมช่างเห็นรายการ เปลี่ยนสถานะ รับเรื่อง กำลังซ่อม เสร็จแล้ว ผู้แจ้งติดตามสถานะได้"),
]
page("prompts", "day", "ไอเดีย app + คำสั่ง", "<p class=\"lede\">เลือกหนึ่งอัน คัดลอกไปพิมพ์ให้ AI แล้วค่อยปรับให้ตรงงานของคุณ</p>" + "".join(
    f'<h2 id="idea-{i}">{t} <small style="font-weight:400;color:var(--ink-3)">· {d}</small></h2>{prompt(p)}' for i, (t, d, p) in enumerate(IDEAS)) + """
<h2 id="idea-tips">พิมพ์ยังไงให้ได้ผลดี</h2>
<div class="cards">
  <div class="card"><h3>บอกว่าใครใช้</h3><p>"พนักงานกรอก หัวหน้าอนุมัติ"</p></div>
  <div class="card"><h3>บอกข้อมูลที่ต้องเก็บ</h3><p>"ชื่อ วันที่ จำนวนเงิน รูปใบเสร็จ"</p></div>
  <div class="card"><h3>แก้ทีละเรื่อง</h3><p>เปิดดูก่อน แล้วค่อยสั่งเพิ่มทีละอย่าง</p></div>
</div>
""")

page("admin", "org", "สำหรับผู้จัด / admin", f"""
<p class="lede">ตั้งค่าให้เสร็จก่อนวันงาน วันจริงจะได้ไม่ติด</p>
<h2 id="ad-before">ก่อนวันงาน</h2>
<ol class="steps">
  <li><b>เพิ่มผู้เข้าร่วมเป็นสมาชิก</b> ใน Console → Members</li>
  <li><b>ใส่ผู้เข้าร่วมใน team</b> app ที่สร้างจะสังกัด team นั้น</li>
  <li><b>ตั้ง AI ของ store</b> ถ้า app ไหนจะใช้ AI ใน app (ไม่จำเป็นสำหรับการสร้าง app)</li>
  <li><b>ส่งเช็กลิสต์เตรียมเครื่อง</b> ให้ผู้เข้าร่วมล่วงหน้า (หน้า <a href="#prepare">ก่อนวันงาน</a>)</li>
</ol>
<h2 id="ad-day">ในวันงาน</h2>
<div class="cards">
  <div class="card"><h3>อนุมัติ go-live</h3><p>คำขอเข้าคิวใน Console → Reviews เปิดดู version บน Staging ก่อนอนุมัติ</p></div>
  <div class="card"><h3>อนุมัติคำขออื่น</h3><p>app ที่ขอใช้ AI, server code หรือข้อมูลของ app อื่น รอ admin อนุมัติ</p></div>
  <div class="card"><h3>ดูภาพรวม</h3><p>Admin overview แสดง app ใหม่และสิ่งที่รอจัดการ</p></div>
</div>
{more(("members", "Members"), ("reviews", "Reviews"), ("admin-overview", "Admin overview"))}
""")

page("help", "org", "ติดปัญหา", """
<p class="lede">อาการที่เจอบ่อยในวัน workshop</p>
<div class="tw"><table class="wide"><thead><tr><th>อาการ</th><th>แก้ยังไง</th></tr></thead><tbody>
<tr><td>sign in แล้วขึ้นว่าไม่มีสิทธิ์</td><td>ให้ admin เพิ่มเป็นสมาชิกของ store</td></tr>
<tr><td>agent ไม่ขึ้นบรรทัด "พร้อมแล้ว"</td><td>เปิดโฟลเดอร์ผิดชั้น เปิดโฟลเดอร์ข้างในที่มีไฟล์ของ app</td></tr>
<tr><td><code>This tool needs Node 18 or newer</code></td><td>ติดตั้ง Node.js รุ่นใหม่จาก nodejs.org แล้วเปิด agent ใหม่</td></tr>
<tr><td>ตรวจ code ไม่ผ่าน</td><td>คัดลอกเหตุผลให้ agent พิมพ์ "แก้ตามนี้แล้วส่งใหม่"</td></tr>
<tr><td>admin ไม่อนุมัติ (Rejected)</td><td>อ่านเหตุผลใน tab Overview ให้ agent แก้ แล้วส่งใหม่</td></tr>
<tr><td>เปิด app แล้วขึ้น 403</td><td>ยังไม่มีสิทธิ์เปิด app นั้น ขอจาก builder ของ app</td></tr>
<tr><td>short name ใช้ไม่ได้</td><td>มีคนใช้แล้ว หรือมีตัวอักษรที่ไม่อนุญาต ลองชื่ออื่น</td></tr>
</tbody></table></div>
""" + more(("reference", "Reference"), ("kit-workflow", "ส่ง version")))

page("it", "org", "สำหรับทีม IT", """
<p class="lede">ระบบทั้งหมดอยู่ใน Google Cloud project ของบริษัทเอง</p>
<div class="flow g4" role="list">
  <div class="fs" role="listitem"><b>ข้อมูล store</b><span>Firestore (NoSQL)</span></div>
  <div class="fs hl" role="listitem"><b>ข้อมูล app</b><span>PostgreSQL (SQL) 1 database ต่อ app</span></div>
  <div class="fs" role="listitem"><b>ไฟล์</b><span>Cloud Storage</span></div>
  <div class="fs" role="listitem"><b>code</b><span>GitLab</span></div>
</div>
<div class="cards">
  <div class="card"><h3>app ไม่ถือ key</h3><p>รหัส database และ AI key อยู่ฝั่ง store ทั้งหมด</p></div>
  <div class="card"><h3>ตรวจก่อนใช้</h3><p>ตรวจ code อัตโนมัติ + admin อนุมัติทุก version</p></div>
  <div class="card"><h3>Backup</h3><p>ย้อนข้อมูลได้ 7 วัน · region สิงคโปร์</p></div>
</div>
<p><a class="more" href="architecture.html">อ่านเอกสารสถาปัตยกรรมระบบฉบับเต็ม →</a></p>
""")

def main():
    SECS = [("start", "เริ่มต้น"), ("day", "วัน workshop"), ("org", "ผู้จัดและ IT")]
    ids = [p[0] for p in P]; title = {p[0]: p[2] for p in P}; secname = dict(SECS)
    arts = []
    for i, (pid, sec, t, html) in enumerate(P):
        pv = f'<a class="pv" href="#{ids[i-1]}"><small>← ก่อนหน้า</small>{title[ids[i-1]]}</a>' if i else "<span></span>"
        nx = f'<a class="nx" href="#{ids[i+1]}"><small>ถัดไป →</small>{title[ids[i+1]]}</a>' if i + 1 < len(ids) else ""
        crumb = "" if pid == "home" else f'<nav class="crumbs" aria-label="ตำแหน่ง"><span>{secname[sec]}</span></nav>'
        h1 = "Workshop: สร้าง app แรกด้วย AI" if pid == "home" else t
        arts.append(f'<article class="page" data-page="{pid}"{"" if pid=="home" else " hidden"}>{crumb}<h1 tabindex="-1">{h1}</h1>'
                    f'<details class="mtoc" hidden><summary>ในหน้านี้</summary><nav></nav></details><div class="content">{html}</div>'
                    f'<nav class="pager" aria-label="หน้าก่อนหน้าและถัดไป">{pv}{nx}</nav></article>')
    side = '<a class="home" href="#home" data-p="home">หน้าแรก</a>' + "".join(
        f'<div class="sec" data-tab="{s}"><h4 class="sech">{n}</h4><div class="secbody"><div class="g">'
        + "".join(f'<a href="#{p[0]}" data-p="{p[0]}">{p[2]}</a>' for p in P if p[1] == s and p[0] != "home") + "</div></div></div>"
        for s, n in SECS) + f'<div class="sec"><h4 class="sech">คู่มือฉบับเต็ม</h4><div class="secbody"><div class="g"><a href="{M}">เปิดคู่มือการใช้งาน ↗</a></div></div></div>'
    pages = {p[0]: {"tab": p[1], "title": p[2], "crumb": secname[p[1]]} for p in P}

    before = open(os.path.join(MAN, "shell-before.html"), encoding="utf-8").read()
    after = open(os.path.join(MAN, "shell-after.html"), encoding="utf-8").read()
    before = before.replace("<title>คู่มือการใช้งาน AEGIS</title>", "<title>Workshop · AEGIS Store</title>")
    before = before.replace("<span>คู่มือการใช้งาน</span>", "<span>Workshop</span>").replace("ค้นหาในคู่มือ", "ค้นหา")
    before = re.sub(r'<details class="pdfmenu">.*?</details>', "", before, flags=re.S)
    before = re.sub(r'(<aside class="side" id="side"[^>]*>\s*).*?(\s*</aside>)', lambda m: m.group(1) + side + m.group(2), before, count=1, flags=re.S)
    before = before.replace("</style>", ".cards .card .role{align-self:flex-start}.content pre{overflow-x:auto;max-width:100%}\n</style>", 1)
    after = re.sub(r"var PAGES=\{.*?\}\}, ANCH=", lambda m: "var PAGES=" + json.dumps(pages, ensure_ascii=False) + ", ANCH=", after, count=1, flags=re.S)
    after = after.replace('placeholder="ค้นหา เช่น go-live, quota, secret"', 'placeholder="ค้นหา เช่น sign in, ส่ง app, go-live"').replace("ค้นหาในคู่มือ", "ค้นหา")
    os.makedirs(OUTD, exist_ok=True)
    open(os.path.join(OUTD, "index.html"), "w", encoding="utf-8").write(before + "\n".join(arts) + after)
    shutil.copyfile(os.path.join(H, "..", "architecture", "index.html"), os.path.join(OUTD, "architecture.html"))
    print("workshop:", len(P), "pages ->", os.path.normpath(OUTD))

if __name__ == "__main__":
    main()
