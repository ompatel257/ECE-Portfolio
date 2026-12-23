#!/usr/bin/env python3
"""
Extract structured engineering text and crisp deduplicated WebP figures from
Om Patel's raw portfolio & reflection PDFs into public/assets/extracted/<id>/,
and render page 1 of public/InternshipResume_OmPatel.pdf to resume_preview.webp.

Run from repo root:
    python scripts/extract_pdf_assets.py
"""

from __future__ import annotations

import hashlib
import io
import json
import os
from collections import defaultdict
from pathlib import Path

import pymupdf
from PIL import Image, ImageChops, ImageStat

REPO_ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = REPO_ROOT / "public"
ASSETS_DIR = PUBLIC_DIR / "assets"
EXTRACTED_DIR = ASSETS_DIR / "extracted"

# Scratch text dump (outside repo so repo stays clean)
SCRATCH_JSON = Path(
    r"C:\Users\ompat\.gemini\antigravity\brain\4f2b0892-7e37-4c7b-b874-98f7bc433bb2\scratch\extracted_dossier.json"
)

# Project ID -> source PDFs (ordered: portfolio first, then reflection)
PROJECT_PDFS: dict[str, list[str]] = {
    "digital-dice": [
        "Digital Dice - Project Reflection.pdf",
    ],
    "touch-screen-tester": [
        "Touch Screen Tester - Project Reflection.pdf",
    ],
    "majority-vote-circuit": [
        "Majority Vote Portfolio.pdf",
        "Majority Vote Reflection - Om Patel.pdf",
    ],
    "date-of-birth-display": [
        "Date of Birth Portfolio.pdf",
        "Date of Birth Reflection - Om Patel.pdf",
    ],
    "power-grid-project": [
        "Power Grid Project Portfolio.pdf",
        "Power Grid Project Reflection.pdf",
    ],
    "copier-jam-detector": [
        "Copier Jam Detector Portfolio.pdf",
        "Copier Jam Detector - Reflection - Om Patel.pdf",
    ],
    "vex-spin-up-robot": [
        "VEX Spin Up Portfolio.pdf",
        "Vex Spin Up Reflection.pdf",
    ],
    "transfer-system-project": [
        "Transfer System Project.pdf",
        "Transfer System Reflection - Om Patel.pdf",
    ],
    "habitat-for-humanity-home": [
        "Habitat for Humanity Portfolio.pdf",
        "Habitat for Humanity - Project Reflection - Patel.pdf",
    ],
    "keystone-library-renovation": [
        "Keystone Library Renovation Portfolio.pdf",
        "Keystone Library Renovation Reflection - Patel.pdf",
    ],
    "carabiner-pen": [
        "Carabiner Pen Portfolio.pdf",
        "Carabiner Pen Portfolio Reflection.pdf",
    ],
    "co2-car": [
        "CO2 Car Portfolio.pdf",
        "CO2 Car Portfolio Reflection.pdf",
    ],
    "puzzle-cube": [
        "Puzzle Cube Portfolio.pdf",
        "Puzzle Cube Project Reflection.pdf",
    ],
    "automoblox-car": [
        "Automoblox Car Portfolio.pdf",
        "Automoblox Car Reflection.pdf",
    ],
}

# Preferred fallback slide pages (1-indexed) if a PDF has fewer than 3 clean
# non-logo embedded images. Every page is auto-cropped of white margins and
# dark Google Slides export bars.
SLIDE_FALLBACK_PAGES: dict[str, list[tuple[str, int]]] = {
    "majority-vote-circuit": [
        ("Majority Vote Portfolio.pdf", 6),
        ("Majority Vote Portfolio.pdf", 8),
        ("Majority Vote Portfolio.pdf", 9),
        ("Majority Vote Portfolio.pdf", 7),
    ],
    "date-of-birth-display": [
        ("Date of Birth Portfolio.pdf", 7),
        ("Date of Birth Portfolio.pdf", 8),
        ("Date of Birth Portfolio.pdf", 9),
        ("Date of Birth Portfolio.pdf", 5),
        ("Date of Birth Portfolio.pdf", 6),
    ],
    "power-grid-project": [
        ("Power Grid Project Portfolio.pdf", 3),
        ("Power Grid Project Portfolio.pdf", 4),
        ("Power Grid Project Portfolio.pdf", 6),
        ("Power Grid Project Portfolio.pdf", 8),
    ],
    "copier-jam-detector": [
        ("Copier Jam Detector Portfolio.pdf", 5),
        ("Copier Jam Detector Portfolio.pdf", 6),
        ("Copier Jam Detector Portfolio.pdf", 7),
        ("Copier Jam Detector - Reflection - Om Patel.pdf", 3),
    ],
    "vex-spin-up-robot": [
        ("VEX Spin Up Portfolio.pdf", 1),
        ("VEX Spin Up Portfolio.pdf", 5),
        ("VEX Spin Up Portfolio.pdf", 7),
        ("VEX Spin Up Portfolio.pdf", 8),
        ("VEX Spin Up Portfolio.pdf", 13),
        ("VEX Spin Up Portfolio.pdf", 19),
    ],
    "transfer-system-project": [
        ("Transfer System Project.pdf", 2),
        ("Transfer System Project.pdf", 3),
        ("Transfer System Project.pdf", 4),
        ("Transfer System Project.pdf", 6),
        ("Transfer System Project.pdf", 8),
    ],
    "habitat-for-humanity-home": [
        ("Habitat for Humanity Portfolio.pdf", 1),
        ("Habitat for Humanity Portfolio.pdf", 11),
        ("Habitat for Humanity Portfolio.pdf", 13),
        ("Habitat for Humanity Portfolio.pdf", 16),
        ("Habitat for Humanity Portfolio.pdf", 19),
    ],
    "keystone-library-renovation": [
        ("Keystone Library Renovation Portfolio.pdf", 24),
        ("Keystone Library Renovation Portfolio.pdf", 25),
        ("Keystone Library Renovation Portfolio.pdf", 26),
        ("Keystone Library Renovation Portfolio.pdf", 27),
        ("Keystone Library Renovation Portfolio.pdf", 29),
    ],
    "carabiner-pen": [
        ("Carabiner Pen Portfolio.pdf", 5),
        ("Carabiner Pen Portfolio.pdf", 7),
        ("Carabiner Pen Portfolio.pdf", 8),
        ("Carabiner Pen Portfolio.pdf", 13),
        ("Carabiner Pen Portfolio.pdf", 20),
    ],
    "co2-car": [
        ("CO2 Car Portfolio.pdf", 4),
        ("CO2 Car Portfolio.pdf", 6),
        ("CO2 Car Portfolio.pdf", 8),
        ("CO2 Car Portfolio.pdf", 9),
        ("CO2 Car Portfolio.pdf", 10),
    ],
    "puzzle-cube": [
        ("Puzzle Cube Portfolio.pdf", 8),
        ("Puzzle Cube Portfolio.pdf", 10),
        ("Puzzle Cube Portfolio.pdf", 12),
        ("Puzzle Cube Portfolio.pdf", 13),
        ("Puzzle Cube Portfolio.pdf", 14),
    ],
    "automoblox-car": [
        ("Automoblox Car Portfolio.pdf", 4),
        ("Automoblox Car Portfolio.pdf", 5),
        ("Automoblox Car Portfolio.pdf", 10),
        ("Automoblox Car Portfolio.pdf", 12),
        ("Automoblox Car Portfolio.pdf", 13),
    ],
}

MIN_SIDE_PX = 180
MAX_FIGS_PER_PROJECT = 6
MAX_WIDTH_PX = 1400
MAX_FIG_BYTES = 120 * 1024  # 120 KB target
MAX_RESUME_BYTES = 160 * 1024  # 160 KB target


def image_dhash(im: Image.Image) -> str:
    """MD5 of a tiny 16x16 grayscale thumbnail for near-duplicate detection."""
    small = im.convert("L").resize((16, 16), Image.BILINEAR)
    # Quantize slightly so recompressed identical graphics collide
    quant = bytes(b // 16 for b in small.tobytes())
    return hashlib.md5(quant).hexdigest()


def raw_md5(data: bytes) -> str:
    return hashlib.md5(data).hexdigest()


def is_solid_or_blank(im: Image.Image) -> bool:
    """Reject images that are nearly uniform solid white/black/single color."""
    rgb = im.convert("RGB")
    small = rgb.resize((64, 64), Image.BILINEAR)
    stat = ImageStat.Stat(small)
    mean_std = sum(stat.stddev) / 3.0
    if mean_std < 8.0:
        return True
    # Replace deprecated Image.getdata() in Pillow 13+
    pixels = list(small.get_flattened_data()) if hasattr(small, "get_flattened_data") else list(small.getdata())
    white = sum(1 for r, g, b in pixels if r > 245 and g > 245 and b > 245)
    black = sum(1 for r, g, b in pixels if r < 12 and g < 12 and b < 12)
    total = len(pixels)
    if white / total > 0.96 or black / total > 0.96:
        return True
    return False


def is_extreme_banner(im: Image.Image) -> bool:
    """Reject ultra-thin decorative header/footer divider bars."""
    w, h = im.size
    ratio = max(w / h, h / w)
    return ratio > 5.0


def trim_borders(im: Image.Image) -> Image.Image:
    """Trim pure-white outer padding and solid dark-gray slide export sidebars."""
    im = im.convert("RGB")
    # 1) Trim white outer border
    bg = Image.new("RGB", im.size, (255, 255, 255))
    diff = ImageChops.difference(im, bg)
    diff = ImageChops.add(diff, diff, 2.0, -10)
    bbox = diff.getbbox()
    if bbox:
        im = im.crop(bbox)
    # 2) Trim narrow solid dark-gray bar on right edge (Google Slides PDF export artifact)
    w, h = im.size
    if w > 300:
        right_cut = w
        for x in range(w - 1, max(w - 180, 0), -1):
            col = [im.getpixel((x, y)) for y in range(0, h, max(1, h // 24))]
            # Check if column is uniform dark gray (~45-70)
            avg = sum(sum(p) / 3.0 for p in col) / len(col)
            var = sum((sum(p) / 3.0 - avg) ** 2 for p in col) / len(col)
            if var < 25 and 35 <= avg <= 90:
                right_cut = x
            else:
                break
        if right_cut < w - 4:
            im = im.crop((0, 0, right_cut, h))
    # 3) Trim tiny leftover white margin cleanly
    bg2 = Image.new("RGB", im.size, (255, 255, 255))
    diff2 = ImageChops.difference(im, bg2)
    diff2 = ImageChops.add(diff2, diff2, 2.0, -10)
    bbox2 = diff2.getbbox()
    if bbox2:
        pad = 4
        im = im.crop((
            max(0, bbox2[0] - pad),
            max(0, bbox2[1] - pad),
            min(im.width, bbox2[2] + pad),
            min(im.height, bbox2[3] + pad),
        ))
    return im


def save_webp_capped(im: Image.Image, out_path: Path, max_width: int, max_bytes: int, start_q: int = 82) -> tuple[int, int, int]:
    """Resize down to max_width and save WebP under max_bytes."""
    rgb = im.convert("RGB")
    if rgb.width > max_width:
        nh = int(rgb.height * (max_width / rgb.width))
        rgb = rgb.resize((max_width, nh), Image.LANCZOS)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    quality = start_q
    work = rgb
    while True:
        buf = io.BytesIO()
        work.save(buf, "WEBP", quality=quality, method=6)
        data = buf.getvalue()
        if len(data) <= max_bytes or (quality <= 42 and work.width <= 720):
            out_path.write_bytes(data)
            return work.width, work.height, len(data)
        if quality > 50:
            quality -= 8
        else:
            nw = max(720, int(work.width * 0.85))
            nh = int(work.height * (nw / work.width))
            work = work.resize((nw, nh), Image.LANCZOS)


def render_pdf_page(pdf_path: Path, page_num: int, dpi: int = 160) -> Image.Image:
    doc = pymupdf.open(str(pdf_path))
    page = doc[page_num - 1]
    pix = page.get_pixmap(dpi=dpi, alpha=False)
    im = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGB")
    doc.close()
    return im


def find_source_pdf(filename: str) -> Path:
    """Look in public/ first, then archive-pdfs/ so script is idempotent."""
    p = PUBLIC_DIR / filename
    if p.exists():
        return p
    arch = REPO_ROOT / "archive-pdfs" / filename
    if arch.exists():
        return arch
    raise FileNotFoundError(f"PDF not found in public/ or archive-pdfs/: {filename}")


# Visually curated replacements for projects whose raw embedded images included
# slide background masks, duplicates, or low-detail textures.
# Each entry is either ("embed", pdf_name, page_1idx, img_idx_0based) or
# ("slide", pdf_name, page_1idx).
CURATED_FIGURES: dict[str, list[tuple[str, str, int]]] = {
    "majority-vote-circuit": [
        ("slide", "Majority Vote Portfolio.pdf", 8),  # Simplified SOP circuit
        ("slide", "Majority Vote Portfolio.pdf", 9),  # Evidence / schematic + breadboard
        ("slide", "Majority Vote Portfolio.pdf", 6),  # Un-simplified vs simplified comparison
        ("embed", "Majority Vote Portfolio.pdf", 9, 0),  # placeholder handled below
    ],
}

# Exact per-project slide replacements applied after embedded extraction:
# list of (fig_filename_to_write, pdf_name, page_1idx)
PATCH_WITH_SLIDES: dict[str, list[tuple[str, str, int]]] = {
    "majority-vote-circuit": [
        ("fig-06.webp", "Majority Vote Portfolio.pdf", 8),   # Simplified SOP schematic
    ],
    "date-of-birth-display": [
        ("fig-01.webp", "Date of Birth Portfolio.pdf", 7),   # Multisim consolidated schematic
    ],
    "copier-jam-detector": [
        ("fig-05.webp", "Copier Jam Detector Portfolio.pdf", 4),  # Truth table slide
    ],
    "co2-car": [
        ("fig-01.webp", "CO2 Car Portfolio.pdf", 6),         # Inventor 3D assembly
    ],
    "puzzle-cube": [
        ("fig-01.webp", "Puzzle Cube Portfolio.pdf", 13),    # Inventor assembly views
        ("fig-05.webp", "Puzzle Cube Portfolio.pdf", 8),     # Plastic prototype fit-check
        ("fig-06.webp", "Puzzle Cube Portfolio.pdf", 12),    # Retail packaging design
    ],
    "vex-spin-up-robot": [
        ("fig-01.webp", "VEX Spin Up Portfolio.pdf", 1),     # Full robot cover hero
        ("fig-04.webp", "VEX Spin Up Portfolio.pdf", 19),    # Fusion 360 CAD assembly
    ],
    "keystone-library-renovation": [
        ("fig-03.webp", "Keystone Library Renovation Portfolio.pdf", 24),  # A-1 First Floor Plan
        ("fig-04.webp", "Keystone Library Renovation Portfolio.pdf", 25),  # A-2 Second Floor Plan
        ("fig-05.webp", "Keystone Library Renovation Portfolio.pdf", 27),  # A-4 Exterior Elevations
        ("fig-06.webp", "Keystone Library Renovation Portfolio.pdf", 29),  # A-6 Section Views
    ],
}

def apply_slide_patches(dossier_data: dict[str, dict], summary: dict[str, dict]) -> None:
    print("\nPass 3: Applying visually curated slide patches...")
    for pid, patches in PATCH_WITH_SLIDES.items():
        proj_dir = EXTRACTED_DIR / pid
        proj_dir.mkdir(parents=True, exist_ok=True)
        figs = dossier_data[pid]["figures"]
        by_name = {Path(f["file"]).name: i for i, f in enumerate(figs)}
        for out_name, fn, pnum in patches:
            pdf_path = find_source_pdf(fn)
            im = trim_borders(render_pdf_page(pdf_path, pnum, dpi=150))
            out_path = proj_dir / out_name
            fw, fh, fbytes = save_webp_capped(im, out_path, MAX_WIDTH_PX, MAX_FIG_BYTES, start_q=82)
            rec = {
                "file": f"./assets/extracted/{pid}/{out_name}",
                "source": fn,
                "ref": f"slide-{pnum}",
                "width": fw,
                "height": fh,
                "bytes": fbytes,
            }
            if out_name in by_name:
                figs[by_name[out_name]] = rec
            else:
                figs.append(rec)
                by_name[out_name] = len(figs) - 1
            print(f"  patched {pid}/{out_name} <- {fn} p.{pnum} ({fw}x{fh}, {fbytes/1024:.1f} KB)")
        figs.sort(key=lambda r: r["file"])
        summary[pid]["count"] = len(figs)
        summary[pid]["total_kb"] = round(sum(f["bytes"] for f in figs) / 1024, 1)


def main() -> None:
    print("Pass 1: Extracting text & hashing embedded images across all project PDFs...")
    raw_hash_projects: dict[str, set[str]] = defaultdict(set)
    dhash_projects: dict[str, set[str]] = defaultdict(set)
    dossier_data: dict[str, dict] = {}

    for pid, pdf_list in PROJECT_PDFS.items():
        texts = []
        for fn in pdf_list:
            pdf_path = find_source_pdf(fn)
            doc = pymupdf.open(str(pdf_path))
            page_texts = []
            for p_idx, page in enumerate(doc):
                txt = page.get_text("text").strip()
                if txt:
                    page_texts.append({"page": p_idx + 1, "text": txt})
                for img_info in page.get_images(full=True):
                    xref = img_info[0]
                    try:
                        base = doc.extract_image(xref)
                    except Exception:
                        continue
                    data = base.get("image")
                    if not data:
                        continue
                    w, h = base.get("width", 0), base.get("height", 0)
                    if w < MIN_SIDE_PX or h < MIN_SIDE_PX:
                        continue
                    raw_hash_projects[raw_md5(data)].add(pid)
                    try:
                        im = Image.open(io.BytesIO(data))
                        dhash_projects[image_dhash(im)].add(pid)
                    except Exception:
                        continue
            texts.append({"file": fn, "pages": len(doc), "content": page_texts})
            doc.close()
        dossier_data[pid] = {"sources": texts, "figures": []}

    # Any image hash appearing in >= 2 different projects is a repeated logo/template
    shared_raw_hashes = {h for h, pids in raw_hash_projects.items() if len(pids) >= 2}
    shared_dhashes = {h for h, pids in dhash_projects.items() if len(pids) >= 2}
    print(f"Identified {len(shared_raw_hashes)} shared raw hashes / {len(shared_dhashes)} shared dhashes (school logos/templates).")

    print("\nPass 2: Extracting crisp deduplicated WebP figures per project...")
    if EXTRACTED_DIR.exists():
        for child in EXTRACTED_DIR.iterdir():
            if child.is_dir():
                for f in child.iterdir():
                    f.unlink()
                child.rmdir()
    EXTRACTED_DIR.mkdir(parents=True, exist_ok=True)

    summary: dict[str, dict] = {}
    for pid, pdf_list in PROJECT_PDFS.items():
        candidates: list[tuple[int, int, str, int, Image.Image]] = []
        seen_local_dhash: set[str] = set()
        seen_local_raw: set[str] = set()

        for fn in pdf_list:
            # Skip reflection PDFs when portfolio PDF exists unless needed later
            pdf_path = find_source_pdf(fn)
            doc = pymupdf.open(str(pdf_path))
            for p_idx, page in enumerate(doc):
                for img_info in page.get_images(full=True):
                    xref = img_info[0]
                    try:
                        base = doc.extract_image(xref)
                    except Exception:
                        continue
                    data = base.get("image")
                    if not data:
                        continue
                    rmd5 = raw_md5(data)
                    if rmd5 in shared_raw_hashes or rmd5 in seen_local_raw:
                        continue
                    w, h = base.get("width", 0), base.get("height", 0)
                    if w < MIN_SIDE_PX or h < MIN_SIDE_PX:
                        continue
                    try:
                        im = Image.open(io.BytesIO(data)).convert("RGB")
                    except Exception:
                        continue
                    if is_extreme_banner(im) or is_solid_or_blank(im):
                        continue
                    dh = image_dhash(im)
                    if dh in shared_dhashes or dh in seen_local_dhash:
                        continue
                    # Heuristic: prefer portfolio slides, larger images, avoid huge white margins
                    is_portfolio = 1 if "portfolio" in fn.lower() or "project.pdf" in fn.lower() else 0
                    area = im.width * im.height
                    seen_local_raw.add(rmd5)
                    seen_local_dhash.add(dh)
                    candidates.append((is_portfolio, area, fn, p_idx + 1, im))
            doc.close()

        # Sort: prefer portfolio PDFs & crisp high-res images, then take diverse top set
        candidates.sort(key=lambda t: (t[0], min(t[1], 2_000_000)), reverse=True)
        chosen: list[tuple[str, str, Image.Image]] = []
        used_pages: dict[tuple[str, int], int] = defaultdict(int)
        for is_port, area, fn, pnum, im in candidates:
            if len(chosen) >= MAX_FIGS_PER_PROJECT:
                break
            # Avoid taking more than 2 images from the same page so figures span the whole project
            if used_pages[(fn, pnum)] >= 2:
                continue
            used_pages[(fn, pnum)] += 1
            chosen.append((fn, f"page-{pnum}", im))

        # Fall back to curated rendered slides ONLY if fewer than 3 clean embedded figures exist
        used_fallback = False
        if len(chosen) < 3 and pid in SLIDE_FALLBACK_PAGES:
            used_fallback = True
            for fn, pnum in SLIDE_FALLBACK_PAGES[pid]:
                if len(chosen) >= MAX_FIGS_PER_PROJECT:
                    break
                pdf_path = find_source_pdf(fn)
                im = trim_borders(render_pdf_page(pdf_path, pnum, dpi=150))
                if not is_solid_or_blank(im):
                    chosen.append((fn, f"slide-{pnum}", im))

        out_files = []
        if chosen:
            proj_dir = EXTRACTED_DIR / pid
            proj_dir.mkdir(parents=True, exist_ok=True)
            for idx, (fn, ref, im) in enumerate(chosen, start=1):
                out_name = f"fig-{idx:02d}.webp"
                out_path = proj_dir / out_name
                fw, fh, fbytes = save_webp_capped(im, out_path, MAX_WIDTH_PX, MAX_FIG_BYTES, start_q=82)
                out_files.append({
                    "file": f"./assets/extracted/{pid}/{out_name}",
                    "source": fn,
                    "ref": ref,
                    "width": fw,
                    "height": fh,
                    "bytes": fbytes,
                })
        dossier_data[pid]["figures"] = out_files
        summary[pid] = {
            "count": len(out_files),
            "used_fallback": used_fallback,
            "total_kb": round(sum(f["bytes"] for f in out_files) / 1024, 1),
        }
        print(f"  {pid:28s}: {len(out_files)} figs ({summary[pid]['total_kb']:6.1f} KB) {'[+slides]' if used_fallback else '[embedded]'}")

    apply_slide_patches(dossier_data, summary)

    # Render page 1 of InternshipResume_OmPatel.pdf -> public/assets/resume_preview.webp
    resume_pdf = PUBLIC_DIR / "InternshipResume_OmPatel.pdf"
    if resume_pdf.exists():
        im_res = render_pdf_page(resume_pdf, 1, dpi=180)
        rw, rh, rbytes = save_webp_capped(im_res, ASSETS_DIR / "resume_preview.webp", 1400, MAX_RESUME_BYTES, start_q=84)
        print(f"\nResume preview: ./assets/resume_preview.webp ({rw}x{rh}, {rbytes/1024:.1f} KB)")

    SCRATCH_JSON.parent.mkdir(parents=True, exist_ok=True)
    SCRATCH_JSON.write_text(json.dumps(dossier_data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"\nSaved full extracted text + manifest to {SCRATCH_JSON}")


if __name__ == "__main__":
    main()
