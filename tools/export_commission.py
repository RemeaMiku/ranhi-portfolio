"""Export a marked display image and its thumbnail for a portfolio commission."""

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps


def save_blurred_cover(image, destination):
    cover = image.copy()
    cover.thumbnail((160, 160), Image.Resampling.LANCZOS)
    cover = cover.filter(ImageFilter.GaussianBlur(max(1, min(cover.size) * 0.075)))
    cover.save(destination / "blurred.webp", quality=80, method=6)


def export(source, destination, credit, font_path, blurred_cover=False):
    with Image.open(source) as original:
        art = ImageOps.exif_transpose(original).convert("RGBA")
    art.thumbnail((2400, 2400), Image.Resampling.LANCZOS)
    edge = min(art.size)
    font = ImageFont.truetype(str(font_path), max(12, round(edge * 0.031)))
    box = font.getbbox(credit, stroke_width=1)
    pad = max(3, edge // 150)
    stamp = Image.new("RGBA", (box[2] - box[0] + 2 * pad, box[3] - box[1] + 2 * pad))
    ImageDraw.Draw(stamp).text(
        (pad - box[0], pad - box[1]), credit, font=font, fill=(255, 255, 255, 110),
        stroke_width=1, stroke_fill=(25, 25, 25, 90),
    )
    stamp.thumbnail((max(1, art.width // 2), art.height), Image.Resampling.LANCZOS)
    stamp = stamp.rotate(18, expand=True, resample=Image.Resampling.BICUBIC)
    step_x = stamp.width + max(1, edge // 6)
    step_y = stamp.height + max(1, edge // 6)
    for row, y in enumerate(range(0, art.height, step_y)):
        for x in range(-(row % 2) * step_x // 2, art.width, step_x):
            art.alpha_composite(stamp, (x, y))
    destination.mkdir(parents=True, exist_ok=True)
    art.info.clear()
    art.save(destination / "display.webp", quality=90, method=6)
    art.thumbnail((800, 800), Image.Resampling.LANCZOS)
    art.save(destination / "preview.webp", quality=86, method=6)
    if blurred_cover:
        save_blurred_cover(art, destination)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Original image from outside the public website")
    parser.add_argument("destination", type=Path, help="Output folder for this commission")
    parser.add_argument("--credit", default="Ranhi", help="Watermark text (default: Ranhi)")
    parser.add_argument("--font", required=True, type=Path, help="Font supporting the credit's language")
    parser.add_argument("--blurred-cover", action="store_true", help="Also export an obscured cover for opt-in viewing")
    args = parser.parse_args()
    if not args.credit.strip():
        parser.error("The watermark credit cannot be empty.")
    if args.source.resolve() in {(args.destination / name).resolve() for name in ("display.webp", "preview.webp", "blurred.webp")}:
        parser.error("Choose a destination separate from the source image.")
    export(args.source, args.destination, args.credit.strip(), args.font, args.blurred_cover)
