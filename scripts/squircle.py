"""Apply macOS app-icon squircle (rounded) mask to a square PNG."""

from PIL import Image, ImageDraw
import sys

src = sys.argv[1]
dst = sys.argv[2]

img = Image.open(src).convert("RGBA")
w, h = img.size
assert w == h, f"expected square, got {w}x{h}"

# macOS Big Sur+ app icon template uses ~22.37% corner radius.
# Rounded rectangle is a close visual approximation of Apple's true squircle
# at this size; pixel difference is imperceptible.
radius = int(w * 0.2237)

mask = Image.new("L", (w, h), 0)
draw = ImageDraw.Draw(mask)
draw.rounded_rectangle((0, 0, w, h), radius=radius, fill=255)

out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
out.paste(img, (0, 0), mask)
out.save(dst, optimize=True)
print(f"wrote {dst} ({w}x{h}, radius={radius}px)")
