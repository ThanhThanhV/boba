"""Chạy lại từ thư mục gốc với Pillow: python scripts/make-cup-boba-milk.py"""

from pathlib import Path

from PIL import Image


ASSETS = Path(__file__).resolve().parents[1] / "assets"

# Nội suy theo độ sáng gốc để giữ bóng và điểm phản sáng trên ly.
MILK_PALETTE = (
    (0, (0, 0, 0)),
    (40, (58, 36, 24)),
    (100, (125, 95, 71)),
    (150, (206, 178, 140)),
    (186, (239, 226, 200)),
    (222, (250, 241, 220)),
    (255, (255, 255, 255)),
)


def milk_color(pixel):
    r, g, b, a = pixel
    # Bọt có cả sắc hồng và đào. Bỏ qua viền gần đen và màu ít bão hòa.
    peak = max(r, g, b)
    chroma = peak - min(r, g, b)
    if not a or peak < 24 or chroma < 6 or g >= peak:
        return pixel
    if peak < 80 and chroma < 0.15 * peak:
        return pixel

    brightness = (2126 * r + 7152 * g + 722 * b) / 10000
    for (low, start), (high, end) in zip(MILK_PALETTE, MILK_PALETTE[1:]):
        if brightness <= high:
            t = (brightness - low) / (high - low)
            rgb = tuple(round(x + t * (y - x)) for x, y in zip(start, end))
            return (*rgb, a)


if __name__ == "__main__":
    cup = Image.open(ASSETS / "cup_taro.png").convert("RGBA")
    cup.putdata([milk_color(pixel) for pixel in cup.get_flattened_data()])
    cup.save(ASSETS / "cup_boba_milk.png")
