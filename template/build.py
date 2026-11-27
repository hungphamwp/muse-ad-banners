#!/usr/bin/env python3
"""Dựng bộ banner 1080x1080 từ ảnh Muse (out/*.webp) + config/brand.json + config/banners.json.

Dùng:  python3 template/build.py            -> xuất tất cả
       python3 template/build.py 2 4        -> chỉ tấm 2 và 4
Kết quả: out/banner-<n>.png và out/preview.png
Cần: pip install playwright pillow && python3 -m playwright install chromium
"""
import html, json, pathlib, sys
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
brand = json.loads((ROOT / "config/brand.json").read_text())
banners = json.loads((ROOT / "config/banners.json").read_text())
css = (ROOT / "template/banner.css").read_text()
c = brand["colors"]
e = html.escape
GLOBE = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/></svg>'

def asset(p):
    return (ROOT / "template" / p).resolve().as_uri()

def tile(i, b):
    bg = (OUT / f"{b['image']}.webp").resolve().as_uri()
    head = f'<div class="logo"><img src="{asset(brand["logo"])}"></div><div class="web">{GLOBE}{e(brand["website"])}</div>'
    if b["type"] == "offer":
        body = (f'<div class="big l1">{e(b["line1"])}</div>'
                f'<div class="big l3"><small>{e(b.get("small",""))}</small>{e(b["big"])}</div>'
                f'<div class="big l4">{e(b.get("sub",""))}</div>')
    else:
        body = f'<div class="kw">{e(b["keyword"])}</div><div class="st">{e(b["sub"])}</div>'
        if b["type"] == "screenshot":
            x = b["box"]; h = round(x["width"] * 900 / 1440) + 34
            body += (f'<div class="win" style="left:{x["left"]}px;top:{x["top"]}px;width:{x["width"]}px;height:{h}px;transform:rotate({x.get("rotate",0)}deg)">'
                     f'<div class="bar"><i></i><i></i><i></i><span>{e(b.get("url",""))}</span></div>'
                     f'<img src="{asset(b["screenshot"])}" style="width:100%;display:block"></div>')
    return f'<section class="t" id="b{i}" style="background-image:url({bg})">{head}{body}<div class="cta"><span>{e(brand["cta"])}</span></div></section>'

def main():
    chon = [int(x) for x in sys.argv[1:]] or list(range(1, len(banners) + 1))
    font = brand.get("font", "Montserrat").replace(" ", "+")
    page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family={font}:ital,wght@0,600;0,700;0,800;1,800;1,900&display=block" rel="stylesheet">
<style>:root{{--primary:{c['primary']};--accent:{c['accent']};--ink:{c['ink']};--hl:{c['highlight']};--font:'{brand.get('font','Montserrat')}'}}{css}</style></head><body>
{''.join(tile(i, banners[i-1]) for i in chon)}</body></html>"""
    f = OUT / "_banners.html"; f.write_text(page)
    with sync_playwright() as p:
        br = p.chromium.launch(); pg = br.new_page(viewport={"width": 1200, "height": 1200})
        pg.goto(f.as_uri(), wait_until="networkidle"); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(800)
        for i in chon:
            pg.locator(f"#b{i}").screenshot(path=str(OUT / f"banner-{i}.png"))
        br.close()
    co = [i for i in range(1, len(banners) + 1) if (OUT / f"banner-{i}.png").exists()]
    W = Image.new("RGB", (len(co) * 560 - 20, 540), "white")
    for k, i in enumerate(co):
        W.paste(Image.open(OUT / f"banner-{i}.png").resize((540, 540)), (k * 560, 0))
    W.save(OUT / "preview.png"); print("xong:", [f"out/banner-{i}.png" for i in chon], "+ out/preview.png")

if __name__ == "__main__":
    main()
