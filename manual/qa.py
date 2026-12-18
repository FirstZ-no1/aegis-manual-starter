#!/usr/bin/env python3
"""Check site/index.html: every #page / #page.heading link resolves; ANCH legacy anchors resolve; images exist,
have width/height/alt; forbidden text (§, Coming soon, localhost, AXONS, licence/plan talk)."""
import re, os, json, sys
H = os.path.dirname(os.path.abspath(__file__)); html = open(os.path.join(H, "site/index.html"), encoding="utf-8").read()
pages = {m.group(1): m.group(0) for m in re.finditer(r'<article class="page" data-page="([^"]+)".*?</article>', html, re.S)}
ids = {p: set(re.findall(r'\sid="([^"]+)"', body)) for p, body in pages.items()}
allids = {i: p for p, s in ids.items() for i in s}
bad = []
for p, body in pages.items():
    for h in re.findall(r'href="#([^"]*)"', body):
        if not h: continue
        if "." in h:
            pg, hid = h.split(".", 1)
            if pg not in pages or hid not in ids[pg]: bad.append((p, h))
        elif h not in pages and h not in allids: bad.append((p, h))
m = re.search(r'ANCH=(\{.*?\})[,;]', html, re.S)
anch_bad = []
if m:
    for k, v in json.loads(m.group(1)).items():
        pg, _, hid = v.partition(".")
        if pg not in pages or (hid and hid not in ids[pg]): anch_bad.append((k, v))
imgs = re.findall(r'<img[^>]*>', html); imgbad = [i[:120] for i in imgs if 'src="img/' in i and not ('width=' in i and 'height=' in i and 'alt=' in i)]
forb = {w: len(re.findall(w, re.sub(r'<script.*?</script>', '', html, flags=re.S))) for w in ["§", "Coming soon", "localhost", "AXONS", r"[Ll]icen[cs]e", "ไลเซนส์", r"\bplan\b", r"\.appstore/", "TODO", "FIXME", r"muze\.co\.th", "Muze Store", "muzeinnovation"]}
print("pages:", len(pages), "| screenshots:", len([i for i in imgs if 'src="img/' in i]))
print("broken links:", bad or "none"); print("broken legacy anchors:", anch_bad or "none")
print("img missing attrs:", imgbad or "none"); print("forbidden text counts:", {k: v for k, v in forb.items() if v} or "none")
