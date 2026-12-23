import hashlib
import json
import os
import posixpath
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter, defaultdict
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageStat
import io

PPTX_PATH = Path(r"c:\Users\ompat\Documents\Resumes\Portfolio\Engineering Portfolio - Patel.pptx")
SCRATCH = Path(r"C:\Users\ompat\.gemini\antigravity\brain\ac540cb2-fa4b-44d6-96b2-99a2719febb0\scratch")
CANDIDATES_DIR = SCRATCH / "pptx_candidates"
SHEETS_DIR = SCRATCH / "pptx_sheets"
TEXT_OUT = SCRATCH / "pptx_text.json"

# Exact slide ranges verified from our PPTX inspection
PROJECT_SLIDES = {
    "touch-screen-tester": range(2, 4),
    "vex-spin-up-robot": range(4, 24),
    "majority-vote-circuit": range(24, 36),
    "date-of-birth-display": range(36, 47),
    "power-grid-project": range(47, 56),
    "transfer-system-project": range(56, 65),
    "copier-jam-detector": range(65, 73),
    "habitat-for-humanity-home": range(73, 93),
    "keystone-library-renovation": range(93, 123),
    "carabiner-pen": range(123, 146),
    "co2-car": range(146, 161),
    "puzzle-cube": range(161, 177),
    "automoblox-car": range(177, 194),
}

NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
}


def slide_project(num: int) -> str | None:
    for pid, rng in PROJECT_SLIDES.items():
        if num in rng:
            return pid
    return None


def border_white_ratio(img: Image.Image) -> float:
    rgb = img.convert("RGB").resize((120, 120))
    px = rgb.load()
    border = []
    for i in range(120):
        border.append(px[i, 0])
        border.append(px[i, 119])
        border.append(px[0, i])
        border.append(px[119, i])
    light = sum(1 for r, g, b in border if r > 225 and g > 225 and b > 225)
    return light / len(border)


def is_solid_or_blank(img: Image.Image) -> bool:
    rgb = img.convert("RGB").resize((64, 64))
    stat = ImageStat.Stat(rgb)
    return max(stat.stddev) < 8.0


def main():
    CANDIDATES_DIR.mkdir(parents=True, exist_ok=True)
    SHEETS_DIR.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(PPTX_PATH) as z:
        all_names = set(z.namelist())
        slide_files = sorted(
            [n for n in all_names if n.startswith("ppt/slides/slide") and n.endswith(".xml")],
            key=lambda s: int("".join(filter(str.isdigit, os.path.basename(s)))),
        )

        # Pass 1: count media hashes across slides to catch repeated logos/backgrounds
        hash_slides: dict[str, set[int]] = defaultdict(set)
        slide_media_map: dict[int, list[tuple[str, str]]] = {}
        slide_texts: dict[int, list[str]] = {}

        for sf in slide_files:
            num = int("".join(filter(str.isdigit, os.path.basename(sf))))
            xml_data = z.read(sf)
            root = ET.fromstring(xml_data)
            texts = [t.text.strip() for t in root.findall(".//a:t", NS) if t.text and t.text.strip()]
            slide_texts[num] = texts

            rels_path = f"ppt/slides/_rels/slide{num}.xml.rels"
            rels = {}
            if rels_path in all_names:
                rroot = ET.fromstring(z.read(rels_path))
                for rel in rroot:
                    rid = rel.attrib.get("Id")
                    target = rel.attrib.get("Target", "")
                    if target and "media/" in target:
                        full = posixpath.normpath(posixpath.join("ppt/slides", target))
                        if full in all_names:
                            rels[rid] = full

            # Collect blips in visual slide order
            ordered_media = []
            seen_in_slide = set()
            for blip in root.findall(".//a:blip", NS):
                rid = blip.attrib.get(f"{{{NS['r']}}}embed")
                if rid and rid in rels:
                    mpath = rels[rid]
                    if mpath not in seen_in_slide:
                        seen_in_slide.add(mpath)
                        raw = z.read(mpath)
                        md5 = hashlib.md5(raw).hexdigest()
                        hash_slides[md5].add(num)
                        ordered_media.append((mpath, md5))
            slide_media_map[num] = ordered_media

        # Save structured text per project
        project_text = {}
        for pid, rng in PROJECT_SLIDES.items():
            project_text[pid] = []
            for num in rng:
                t = slide_texts.get(num, [])
                if t:
                    project_text[pid].append({"slide": num, "text": t})
        TEXT_OUT.write_text(json.dumps(project_text, indent=2), encoding="utf-8")

        # Pass 2: export unique good candidates per project + build contact sheets
        manifest = {}
        for pid, rng in PROJECT_SLIDES.items():
            pdir = CANDIDATES_DIR / pid
            pdir.mkdir(parents=True, exist_ok=True)
            for old in pdir.glob("*"):
                old.unlink()

            seen_hashes = set()
            items = []
            idx = 0
            for num in rng:
                title = " ".join(slide_texts.get(num, [])[:4])[:60]
                for mpath, md5 in slide_media_map.get(num, []):
                    if md5 in seen_hashes:
                        continue
                    # Ignore logos/backgrounds appearing on >= 4 slides
                    if len(hash_slides[md5]) >= 4:
                        continue
                    ext = os.path.splitext(mpath)[1].lower()
                    if ext not in {".png", ".jpg", ".jpeg"}:
                        continue
                    raw = z.read(mpath)
                    try:
                        img = Image.open(io.BytesIO(raw))
                        img = ImageOps.exif_transpose(img)
                    except Exception:
                        continue
                    w, h = img.size
                    if min(w, h) < 160 or (w * h) < 48000:
                        continue
                    # Flatten transparency onto white so schematics look clean
                    if img.mode in ("RGBA", "LA", "P"):
                        bg = Image.new("RGB", img.size, (255, 255, 255))
                        rgba = img.convert("RGBA")
                        bg.paste(rgba, mask=rgba.split()[3])
                        work = bg
                    else:
                        work = img.convert("RGB")
                    if is_solid_or_blank(work):
                        continue

                    seen_hashes.add(md5)
                    idx += 1
                    white_ratio = round(border_white_ratio(work), 2)
                    kind = "schematic" if white_ratio >= 0.65 else "photo"
                    out_file = pdir / f"c{idx:02d}_s{num}.png"
                    thumb = work.copy()
                    thumb.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
                    thumb.save(out_file, "PNG")
                    items.append({
                        "idx": idx,
                        "file": out_file.name,
                        "src": mpath,
                        "slide": num,
                        "title": title,
                        "w": w,
                        "h": h,
                        "whiteBorder": white_ratio,
                        "guess": kind,
                    })

            manifest[pid] = items
            print(f"{pid}: {len(items)} clean raw images")

            # Contact sheet (max 36 per sheet, 6 cols)
            if items:
                cols = 6
                cw, ch = 260, 210
                rows = (len(items) + cols - 1) // cols
                sheet = Image.new("RGB", (cols * cw, rows * ch), (20, 24, 30))
                draw = ImageDraw.Draw(sheet)
                for i, it in enumerate(items):
                    r, c = divmod(i, cols)
                    ox, oy = c * cw, r * ch
                    im = Image.open(pdir / it["file"])
                    im.thumbnail((cw - 14, ch - 46), Image.Resampling.LANCZOS)
                    ix = ox + (cw - im.width) // 2
                    iy = oy + 6 + (ch - 48 - im.height) // 2
                    # Slight plate bg so transparent/white edge is clear
                    draw.rectangle([ox + 5, oy + 4, ox + cw - 5, oy + ch - 40], fill=(40, 44, 52))
                    sheet.paste(im, (ix, iy))
                    label = f"#{it['idx']:02d} S{it['slide']} {it['guess'][0].upper()} {it['w']}x{it['h']}"
                    draw.text((ox + 7, oy + ch - 35), label, fill=(250, 220, 120))
                    draw.text((ox + 7, oy + ch - 19), it["title"][:32], fill=(200, 210, 220))
                sheet.save(SHEETS_DIR / f"{pid}.jpg", "JPEG", quality=85)

        (SCRATCH / "pptx_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
