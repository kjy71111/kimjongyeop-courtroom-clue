#!/usr/bin/env python3
"""「이의 있음!」 스탬프 로고 기반 앱 아이콘·스플래시 생성.

외부 라이브러리 없이 Pillow와 시스템 한글 세리프 폰트(Noto Serif CJK KR)로 그린다.
결과물: public/icons/*.png, android/app/src/main/res/mipmap-*/ic_launcher*.png,
        android/app/src/main/res/drawable*/splash.png
"""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
FONT_BOLD = "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf"

NAVY_DEEP = (5, 8, 15)
NAVY_MID = (11, 20, 36)
NAVY_LIGHT = (22, 35, 61)
GOLD = (217, 178, 94)
GOLD_LIGHT = (243, 227, 184)
CRIMSON = (209, 84, 106)
CRIMSON_DEEP = (178, 59, 78)
CREAM = (251, 243, 221)


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def background(size: int) -> Image.Image:
    """radial-gradient(120% 100% at 50% 26%, #16233d, #0b1424 52%, #05080f)."""
    img = Image.new("RGB", (size, size), NAVY_DEEP)
    px = img.load()
    cx, cy = size * 0.5, size * 0.26
    max_r = size * 1.15
    for y in range(size):
        for x in range(size):
            d = math.hypot(x - cx, y - cy) / max_r
            if d >= 0.52:
                t = min(1.0, (d - 0.52) / 0.48)
                px[x, y] = lerp(NAVY_MID, NAVY_DEEP, t)
            else:
                t = d / 0.52
                px[x, y] = lerp(NAVY_LIGHT, NAVY_MID, t)
    return img


def stamp_layer(scale: float) -> Image.Image:
    """회전한 도장(테두리 두 겹 + 「이의」 + 「있음!」 배지)."""
    s = int(360 * scale)
    layer = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    box = int(s * 0.08)
    w = s - box * 2
    radius = int(w * 0.09)
    # 도장 바탕
    d.rounded_rectangle(
        (box, box, box + w, box + w),
        radius=radius,
        fill=(178, 59, 78, 34),
        outline=CRIMSON + (255,),
        width=max(4, int(w * 0.055)),
    )
    # 안쪽 얇은 테두리
    inset = int(w * 0.075)
    d.rounded_rectangle(
        (box + inset, box + inset, box + w - inset, box + w - inset),
        radius=int(radius * 0.6),
        outline=CRIMSON + (140,),
        width=max(2, int(w * 0.008)),
    )
    # 「이의」
    font_path = FONT_BOLD
    word_size = int(w * 0.40)
    font = ImageFont.truetype(font_path, word_size)
    text = "이의"
    bbox = d.textbbox((0, 0), text, font=font, stroke_width=2)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = box + (w - tw) / 2 - bbox[0]
    ty = box + (w - th) / 2 - bbox[1] - int(w * 0.055)
    d.text((tx, ty), text, font=font, fill=(226, 111, 132, 255), stroke_width=2,
           stroke_fill=(42, 13, 20, 170))
    # 「있음!」 배지
    badge_font = ImageFont.truetype(font_path, int(w * 0.155))
    badge_text = "있음!"
    pad_x, pad_y = int(w * 0.045), int(w * 0.028)
    bb = d.textbbox((0, 0), badge_text, font=badge_font)
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    bx2 = box + w - int(w * 0.05)
    by2 = box + w - int(w * 0.06)
    bx1, by1 = bx2 - (bw + pad_x * 2), by2 - (bh + pad_y * 2)
    d.rounded_rectangle((bx1, by1, bx2, by2), radius=int(w * 0.012), fill=CRIMSON_DEEP + (255,))
    d.text((bx1 + pad_x - bb[0], by1 + pad_y - bb[1]), badge_text, font=badge_font, fill=CREAM + (255,))
    return layer.rotate(-6, resample=Image.BICUBIC, expand=True)


def icon(size: int, art_fraction: float = 0.86) -> Image.Image:
    img = background(size)
    # 은은한 금색 후광
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gr = int(size * 0.46)
    gd.ellipse((size / 2 - gr, size / 2 - gr, size / 2 + gr, size / 2 + gr),
               fill=(217, 178, 94, 34))
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.09))
    img = Image.alpha_composite(img.convert("RGBA"), glow)

    # 금색 테두리 링
    ring = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    rd = ImageDraw.Draw(ring)
    ins = int(size * 0.055)
    rd.rounded_rectangle((ins, ins, size - ins, size - ins), radius=int(size * 0.15),
                         outline=GOLD + (86,), width=max(2, int(size * 0.006)))
    img = Image.alpha_composite(img, ring)

    # 스탬프
    stamp = stamp_layer(size / 512 * art_fraction)
    st_w = stamp.width
    img.alpha_composite(stamp, ((size - st_w) // 2, (size - st_w) // 2))
    return img


def main() -> None:
    icons = ROOT / "public" / "icons"
    icons.mkdir(parents=True, exist_ok=True)

    big = icon(1024)
    big.resize((512, 512), Image.LANCZOS).convert("RGB").save(icons / "icon-512.png")
    big.resize((192, 192), Image.LANCZOS).convert("RGB").save(icons / "icon-192.png")
    big.resize((180, 180), Image.LANCZOS).convert("RGB").save(icons / "apple-touch-icon.png")
    # maskable: 안전 영역(중앙 80%) 안에 그림이 들어가도록 여백을 더 준다
    icon(1024, art_fraction=0.68).resize((512, 512), Image.LANCZOS).convert("RGB").save(
        icons / "icon-maskable-512.png"
    )

    # 안드로이드 런처 아이콘
    res = ROOT / "android" / "app" / "src" / "main" / "res"
    densities = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    square = icon(1024, art_fraction=0.90).convert("RGB")
    round_mask = Image.new("L", (1024, 1024), 0)
    ImageDraw.Draw(round_mask).ellipse((0, 0, 1023, 1023), fill=255)
    for folder, px in densities.items():
        target = res / folder
        target.mkdir(parents=True, exist_ok=True)
        sq = square.resize((px, px), Image.LANCZOS)
        sq.save(target / "ic_launcher.png")
        rnd = sq.convert("RGBA")
        rnd.putalpha(round_mask.resize((px, px), Image.LANCZOS))
        rnd.save(target / "ic_launcher_round.png")
        # 적응형 아이콘 전경(안전 영역 안쪽에 그림)
        fg = Image.new("RGBA", (px * 2, px * 2), (0, 0, 0, 0))
        art = icon(512, art_fraction=0.60).convert("RGBA").resize((int(px * 1.35), int(px * 1.35)), Image.LANCZOS)
        fg.alpha_composite(art, ((px * 2 - art.width) // 2, (px * 2 - art.height) // 2))
        fg.save(target / "ic_launcher_foreground.png")

    # 스플래시(세로·가로, 각 밀도)
    splash_dirs = [p for p in res.glob("drawable*") if p.is_dir()]
    sizes = {
        "drawable": (480, 320),
        "drawable-land-mdpi": (480, 320), "drawable-port-mdpi": (320, 480),
        "drawable-land-hdpi": (800, 480), "drawable-port-hdpi": (480, 800),
        "drawable-land-xhdpi": (1280, 720), "drawable-port-xhdpi": (720, 1280),
        "drawable-land-xxhdpi": (1600, 960), "drawable-port-xxhdpi": (960, 1600),
        "drawable-land-xxxhdpi": (1920, 1280), "drawable-port-xxxhdpi": (1280, 1920),
    }
    for folder, (w, h) in sizes.items():
        target = res / folder
        if not target.is_dir():
            continue
        base = background(max(w, h)).crop((0, 0, w, h)) if w != h else background(w)
        if w != h:
            base = Image.new("RGB", (w, h), NAVY_DEEP)
            # 세로/가로 모두 중앙 배치가 되도록 단색 + 로고만
        logo = icon(512, art_fraction=0.82).convert("RGBA")
        side = int(min(w, h) * 0.52)
        logo = logo.resize((side, side), Image.LANCZOS)
        base = base.convert("RGBA")
        base.alpha_composite(logo, ((w - side) // 2, (h - side) // 2))
        base.convert("RGB").save(target / "splash.png")

    print("done")


if __name__ == "__main__":
    main()
