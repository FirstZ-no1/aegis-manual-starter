#!/usr/bin/env python3
"""Assemble the manual: shell-before + pages/<id>.html + shell-after (a chapter with no page yet is skipped and listed).
Writes two outputs:
  site/  one index.html with every chapter inline (+ img/): preview it, qa.py and make-pdf.mjs read it
  app/   the copy that goes into the AEGIS app: index.html is only the shell, each chapter is its own
         pages/<id>.html fetched on load (the store refuses an .html file over 1,500 lines), no PDF menu
         (PDFs do not fit the 40 MB app limit).
Usage: python3 build.py"""
import json, os, re, shutil, sys
H = os.path.dirname(os.path.abspath(__file__))
ORDER = ["home", "about", "signin", "store", "account", "assistant", "build-start", "kit-start", "kit-workflow", "app-page", "advanced", "capabilities", "kit-reference", "admin-overview", "admin-apps", "insights", "members", "reviews", "settings", "app-patches", "activity", "integrations", "datasets", "extensions", "arsenals", "reference"]
parts = []; todo = []
for p in ORDER:
    src = os.path.join(H, "pages", p + ".html")
    if not os.path.exists(src):
        todo.append(p); continue
    t = open(src, encoding="utf-8").read().strip()
    if p != "home" and ' hidden>' not in t.split("\n", 1)[0]:
        t = t.replace(f'data-page="{p}">', f'data-page="{p}" hidden>', 1)
    if p != "home":  # "PDF บทนี้": the chapter's file from tools/make-pdf.mjs
        title = re.search(r"<h1[^>]*>(.*?)</h1>", t, re.S).group(1).strip()
        dl = (f'<a class="pdfdl" href="pdf/aegis-manual-{p}.pdf" download="AEGIS คู่มือ - {re.sub(r"<[^>]+>|[\\/:*?\"]", "", title)}.pdf" '
              f'aria-label="ดาวน์โหลดบท {title} เป็น PDF"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
              f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>PDF บทนี้</a>')
        t = t.replace(f'data-page="{p}" hidden>', f'data-page="{p}" hidden>' + dl, 1)
    parts.append(t)
html = open(os.path.join(H, "shell-before.html"), encoding="utf-8").read() + "\n".join(parts) + open(os.path.join(H, "shell-after.html"), encoding="utf-8").read()
os.makedirs(os.path.join(H, "site"), exist_ok=True)
open(os.path.join(H, "site", "index.html"), "w", encoding="utf-8").write(html)
if os.path.isdir(os.path.join(H, "img")):
    shutil.copytree(os.path.join(H, "img"), os.path.join(H, "site", "img"), dirs_exist_ok=True)
# PDFs (tools/make-pdf.mjs writes them into site/pdf, which this build never deletes)
pdfs = re.findall(r'href="(pdf/[^"]+\.pdf)"', html)
nopdf = [x for x in pdfs if not os.path.exists(os.path.join(H, "site", x))]
if nopdf: print("PDF not made yet:", len(nopdf), "file(s) -> node tools/make-pdf.mjs")
# sanity: every <img src> exists
miss = [s for s in re.findall(r'<img[^>]+src="(img/[^"]+)"', html) if not os.path.exists(os.path.join(H, "site", s))]
ids = re.findall(r'\sid="([^"]+)"', html); dup = sorted({i for i in ids if ids.count(i) > 1})
print("built site/index.html", len(html)//1024, "KB;", "missing images:", miss or "none", "; duplicate ids:", dup or "none")
if todo: print("chapters not written yet:", ", ".join(todo))

# ---- app/ for AEGIS ----
A = os.path.join(H, "app"); shutil.rmtree(A, ignore_errors=True); os.makedirs(os.path.join(A, "pages"))
done = [p for p in ORDER if p not in todo]
for p, t in zip(done, parts):
    t = re.sub(r'<a class="pdfdl".*?</a>', "", t, count=1, flags=re.S)
    open(os.path.join(A, "pages", p + ".html"), "w", encoding="utf-8").write(t + "\n")
before = re.sub(r'\s*<details class="pdfmenu">.*?</details>', "", open(os.path.join(H, "shell-before.html"), encoding="utf-8").read(), count=1, flags=re.S)
after = open(os.path.join(H, "shell-after.html"), encoding="utf-8").read()
head, tail = "<script>\n(function(){\n  var PAGES=", "})();\n</script>\n\n<div class=\"lb\""
assert after.count(head) == 1 and after.count(tail) == 1, "shell-after.html changed: update the app split in build.py"
loader = ("};\n</script>\n<script>\n(function(){ // chapters live in pages/<id>.html; insert them in order, then start the manual\n"
          "  var ids=" + json.dumps(done) + ";\n"
          "  Promise.all(ids.map(function(p){return fetch('pages/'+p+'.html').then(function(r){if(!r.ok)throw new Error(p);return r.text()})}))\n"
          "    .then(function(h){document.getElementById('main').insertAdjacentHTML('beforeend',h.join('\\n'));window.__manualInit()})\n"
          "    .catch(function(e){document.getElementById('main').textContent='โหลดคู่มือไม่สำเร็จ ('+e.message+') ลองรีเฟรชหน้านี้'});\n"
          "})();\n</script>\n\n<div class=\"lb\"")
after = after.replace(head, "<script>\nwindow.__manualInit=function(){\n  var PAGES=").replace(tail, loader)
open(os.path.join(A, "index.html"), "w", encoding="utf-8").write(before + after)
if os.path.isdir(os.path.join(H, "img")):
    shutil.copytree(os.path.join(H, "img"), os.path.join(A, "img"))
big = [(f, n) for f in os.listdir(os.path.join(A, "pages")) for n in [open(os.path.join(A, "pages", f), encoding="utf-8").read().count("\n") + 1] if n > 1500]
mb = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(A) for f in fs) / 1024 / 1024
print(f"app/ for AEGIS: {len(done)} chapters, {mb:.1f} MB (limit 40), index.html {(before + after).count(chr(10)) + 1} lines;",
      "chapters over 1,500 lines:", big or "none")
sys.exit(1 if miss or big or mb > 38 else 0)
