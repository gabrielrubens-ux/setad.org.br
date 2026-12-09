#!/usr/bin/env python3
"""Gera ícones PWA OrçaJá (OJ) — requer: pip install pillow"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

BRAND = "#EA580C"
TEAL = "#0B3D3A"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "icons"


def hex_rgb(h: str):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


def make_icon(size: int, path: Path):
    img = Image.new("RGB", (size, size), hex_rgb(BRAND))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, int(size * 0.78), size, size], fill=hex_rgb(TEAL))
    r = int(size * 0.36)
    cx, cy = size // 2, int(size * 0.42)
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255))
    text = "OJ"
    font_size = int(size * 0.34)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
    except OSError:
        font = ImageFont.load_default()
    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text((cx - tw / 2, cy - th / 2 - bbox[1]), text, fill=hex_rgb(TEAL), font=font)
    img.save(path, format="PNG", optimize=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for s in (192, 512):
        make_icon(s, OUT / f"icon-{s}.png")
    print(f"Ícones gerados em {OUT}")


if __name__ == "__main__":
    main()