"""Remove baked-in dock text without touching the label borders."""
from pathlib import Path

from PIL import Image


ASSETS = Path(__file__).resolve().parents[1] / "assets"


def clear_band(path, size, box):
    with Image.open(path) as image:
        if image.size != size or image.mode != "RGBA":
            raise ValueError(f"Unexpected dock artwork: {path}")
        left, top, right, bottom = box
        # Repeat a clean scanline to preserve the horizontal cream gradient.
        strip = image.crop((left, top - 1, right, top))
        fill = strip.resize((right - left, bottom - top), Image.Resampling.NEAREST)
        if image.crop(box).tobytes() == fill.tobytes():
            return
        image.paste(fill, box)
    image.save(path, optimize=True)


if __name__ == "__main__":
    for jar in ASSETS.glob("jar_*.png"):
        clear_band(jar, (160, 206), (45, 107, 116, 126))
    for tray in ASSETS.glob("tray_*.png"):
        clear_band(tray, (186, 160), (48, 123, 138, 138))
