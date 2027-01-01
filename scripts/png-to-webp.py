"""Convert only the copied Poki assets, never the source images."""
from pathlib import Path
from PIL import Image

assets = Path(__file__).resolve().parents[1] / "dist" / "poki" / "assets"
for png in assets.rglob("*.png"):
    if png.name == "favicon-32.png":
        continue
    with Image.open(png) as image:
        if png.name.startswith("cust_"):
            image.thumbnail((320, 320), Image.Resampling.LANCZOS)
        elif png.name.startswith(("jar_", "tray_", "cup_")):
            image.thumbnail((256, 256), Image.Resampling.LANCZOS)
        image.save(png.with_suffix(".webp"), quality=82, method=6)
    png.unlink()
