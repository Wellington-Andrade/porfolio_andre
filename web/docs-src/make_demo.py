# Gera as imagens da marca fictícia "MAREZ" usada no guia e no vídeo
# (logo transparente, foto de abertura, capa do card e 3 cartazes).
import os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = os.path.join(os.path.dirname(__file__), "demo")
os.makedirs(OUT, exist_ok=True)
FONT = r"C:\Windows\Fonts\bahnschrift.ttf"

def font(size, style="Bold Condensed"):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_name(style)
    except Exception: pass
    return f

def tracked(draw, xy, text, f, fill, track=0, anchor_center=False):
    # texto com espaçamento entre letras
    widths = [draw.textlength(c, font=f) for c in text]
    total = sum(widths) + track * (len(text) - 1)
    x, y = xy
    if anchor_center: x -= total / 2
    for c, w in zip(text, widths):
        draw.text((x, y), c, font=f, fill=fill)
        x += w + track
    return total

def grain(img, amount=10, seed=1):
    random.seed(seed)
    n = Image.effect_noise(img.size, amount).convert("L")
    return Image.blend(img, Image.merge("RGB", (n, n, n)), 0.06)

def logo(color=(255, 255, 255, 255), w=1600, h=360):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # símbolo: órbita (círculo + ponto)
    cx, cy, r = 170, h // 2, 120
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=color, width=22)
    d.ellipse((cx + r - 46, cy - r - 10, cx + r + 30, cy - r + 66), fill=color)
    f = font(300)
    tracked(d, (360, h // 2 - 190), "MAREZ", f, color, track=46)
    bbox = im.getbbox()
    return im.crop((bbox[0] - 10, bbox[1] - 10, bbox[2] + 10, bbox[3] + 10))

def backdrop(w, h, seed=3):
    # "foto" abstrata: céu noturno azul-petróleo com luzes quentes desfocadas e horizonte
    random.seed(seed)
    im = Image.new("RGB", (w, h))
    px = im.load()
    for y in range(h):
        t = y / h
        r = int(10 + 22 * t); g = int(22 + 40 * t); b = int(36 + 46 * t)
        for x in range(w):
            px[x, y] = (r, g, b)
    glow = Image.new("RGB", (w, h), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for _ in range(16):
        x = random.randint(0, w); y = random.randint(int(h * .35), int(h * .7)); rr = random.randint(40, 160)
        c = random.choice([(255, 150, 70), (255, 190, 110), (120, 200, 220)])
        gd.ellipse((x - rr, y - rr, x + rr, y + rr), fill=c)
    glow = glow.filter(ImageFilter.GaussianBlur(70))
    im = Image.blend(im, glow, 0.0)
    im = Image.composite(glow, im, glow.convert("L").point(lambda v: min(255, int(v * .55))))
    d = ImageDraw.Draw(im)
    # horizonte e órbitas finas
    d.rectangle((0, int(h * .72), w, h), fill=(8, 12, 16))
    for i, rr in enumerate((h * .55, h * .75, h * .95)):
        d.ellipse((w * .62 - rr, h * .42 - rr, w * .62 + rr, h * .42 + rr), outline=(160, 190, 200), width=2)
    return grain(im.filter(ImageFilter.GaussianBlur(1.2)), 30, seed)

def poster(n, bg, fg, accent, seed):
    W, H = 1200, 1500
    im = Image.new("RGB", (W, H), bg)
    d = ImageDraw.Draw(im)
    # forma geométrica
    random.seed(seed)
    r = 430
    cx, cy = W // 2 + random.randint(-80, 80), 640
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=accent)
    d.ellipse((cx - r + 70, cy - r + 70, cx + r - 70, cy + r - 70), outline=bg, width=10)
    lg = logo(color=fg + (255,), w=1600, h=360)
    lg = lg.resize((int(lg.width * .32), int(lg.height * .32)), Image.LANCZOS)
    im.paste(lg, (70, 70), lg)
    tracked(d, (W - 70 - 190, 86), f"{n:02d} / 03", font(44, "SemiBold Condensed"), fg, track=6)
    tracked(d, (70, 1110), "ÓRBITA", font(250), fg, track=10)
    d.line((70, 1395, W - 70, 1395), fill=fg, width=3)
    tracked(d, (70, 1415), "SS27 · COLEÇÃO", font(40, "SemiBold Condensed"), fg, track=8)
    tracked(d, (W - 70 - 250, 1415), "SÃO PAULO", font(40, "SemiBold Condensed"), fg, track=8)
    return grain(im, 18, seed)

lg = logo()
lg.save(os.path.join(OUT, "marez-logo.png"))
hero = backdrop(2400, 1350)
hero.save(os.path.join(OUT, "marez-abertura.jpg"), quality=90)
cover = backdrop(2105, 1488, seed=5)
small = lg.resize((int(lg.width * .62), int(lg.height * .62)), Image.LANCZOS)
cover.paste(small, ((cover.width - small.width) // 2, int(cover.height * .44) - small.height // 2), small)
cover.save(os.path.join(OUT, "marez-capa.jpg"), quality=90)
palettes = [((180, 71, 43), (244, 236, 221), (222, 120, 62)),
            ((216, 199, 163), (20, 23, 31), (190, 160, 110)),
            ((20, 23, 31), (244, 236, 221), (46, 92, 110))]
for i, (bg, fg, ac) in enumerate(palettes, 1):
    poster(i, bg, fg, ac, i).save(os.path.join(OUT, f"marez-cartaz-0{i}.jpg"), quality=90)
print(sorted(os.listdir(OUT)))
