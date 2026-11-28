# Monta o vídeo "marca nova em 1 minuto" a partir dos prints do passo a passo (MAREZ).
# Cada print vira um "slide" com zoom lento, destaque amarelo no lugar do clique e legenda.
import json, os, subprocess
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, "shots")
OUT = os.path.join(HERE, "..", "public", "ajuda", "video-nova-marca.mp4")
MARKS = json.load(open(os.path.join(HERE, "marks.json"), encoding="utf-8"))
W, H, IMG_H, FPS = 1280, 900, 800, 25
HOLD, FADE = 3.0, 0.4
FONT = r"C:\Windows\Fonts\bahnschrift.ttf"
YELLOW = (255, 204, 0)

def font(size, style="SemiBold"):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_name(style)
    except Exception: pass
    return f

SLIDES = [
    ("intro", "Como incluir uma marca nova", []),
    ("t01-nova-marca", "Em Marcas, clique no +", ["mais"]),
    ("t02-nome-digitado", "Escreva o nome e clique em Generate", ["nome", "generate"]),
    ("t02-nome-digitado", "Capa do card: Upload (do computador) ou Select (da biblioteca)", ["upload", "select"]),
    ("t03-biblioteca", "Escolha a imagem", ["escolhida"]),
    ("t04-card-pronto", "Pronto. Tudo salva sozinho", ["capa", "salvo"]),
    ("t04b-alt-resumo", "Descrição da imagem e resumo", ["alt", "resumo"]),
    ("t05-pagina-vazia", "Aba Página → Add item", ["pagina", "add"]),
    ("t06-escolher-template", "Escolha o template: Abertura com logo", ["logo"]),
    ("t07-abertura-logo-vazia", "Logo: Select ou Upload (PNG transparente)", ["select"]),
    ("t08-logo-escolhido", "Logo escolhido", ["logo"]),
    ("t09-fundo-escolhido", "Foto de fundo", ["fundo"]),
    ("t10-textos", "Linha de cima e texto (o inglês é opcional)", ["linha", "texto"]),
    ("t11-busca-grade", "Add item de novo: dá pra buscar o template", ["busca", "grade"]),
    ("t12-grade-titulo", "Título da grade e Add item pra cada imagem", ["titulo", "add"]),
    ("t14-grade-imagens", "Os três cartazes", ["imagens"]),
    ("t15-colunas-formato", "Colunas e formato dos cards", ["colunas", "formato"]),
    ("t17-texto-centralizado", "Uma seção de Texto, centralizada", ["alinhamento"]),
    ("t18-secoes-prontas", "Seções prontas → Publish", ["secoes", "publish"]),
    ("t19-publicado", "Publicado!", ["aviso"]),
    ("t20-ligar-marca", "Página Marcas → Add item → busque a marca", ["busca", "marez"]),
    ("t21-marca-na-lista", "Publish de novo", ["marez", "publish"]),
    ("t22-site-card", "No site: o card…", ["card"]),
    ("t23-site-abertura", "…a abertura…", []),
    ("t24-site-grade", "…a grade…", []),
    ("t25-site-texto", "…e o texto.", []),
    ("outro", "Nada vai pro site antes do Publish. Pode testar à vontade.", []),
]

def card(title, sub=None):
    im = Image.new("RGB", (W, H), (11, 12, 16))
    d = ImageDraw.Draw(im)
    logo = Image.open(os.path.join(HERE, "demo", "marez-logo.png")).convert("RGBA")
    logo = logo.resize((int(logo.width * .42), int(logo.height * .42)), Image.LANCZOS)
    im.paste(logo, ((W - logo.width) // 2, 250), logo)
    f = font(58, "Bold Condensed")
    tw = d.textlength(title, font=f)
    d.text(((W - tw) / 2, 470), title, font=f, fill=(236, 235, 231))
    if sub:
        f2 = font(28)
        tw = d.textlength(sub, font=f2)
        d.text(((W - tw) / 2, 560), sub, font=f2, fill=(141, 143, 150))
    return im

def slide_frames(name, caption, keys, n):
    """Gera n quadros: zoom lento (1.0 → 1.06) em direção ao primeiro destaque."""
    if name in ("intro", "outro"):
        base = card(caption, "Guia do admin · portfólio André Alves" if name == "intro" else "Guia do admin")
        return [base] * n
    shot = Image.open(os.path.join(SHOTS, name + ".png")).convert("RGB").resize((W, IMG_H), Image.LANCZOS)
    s = W / 800
    ov = shot.copy()
    d = ImageDraw.Draw(ov)
    m = MARKS.get(name, {})
    for i, k in enumerate(keys):
        if k not in m: continue
        x, y, w, h = [v * s for v in m[k]]
        d.rounded_rectangle((x - 4, y - 4, x + w + 4, y + h + 4), radius=10, outline=(0, 0, 0), width=8)
        d.rounded_rectangle((x - 4, y - 4, x + w + 4, y + h + 4), radius=10, outline=YELLOW, width=4)
        if len(keys) > 1:
            cx, cy = x - 4, y - 4
            d.ellipse((cx - 16, cy - 16, cx + 16, cy + 16), fill=YELLOW)
            fn = font(22, "Bold")
            t = str(i + 1)
            d.text((cx - d.textlength(t, font=fn) / 2, cy - 14), t, font=fn, fill=(20, 20, 20))
    # ponto de foco do zoom
    if keys and keys[0] in m:
        x, y, w, h = [v * s for v in m[keys[0]]]
        fx, fy = x + w / 2, y + h / 2
    else:
        fx, fy = W / 2, IMG_H / 2
    # legenda
    bar = Image.new("RGB", (W, H - IMG_H), (11, 12, 16))
    bd = ImageDraw.Draw(bar)
    fc = font(36)
    tw = bd.textlength(caption, font=fc)
    bd.text(((W - tw) / 2, 30), caption, font=fc, fill=(236, 235, 231))
    frames = []
    for i in range(n):
        z = 1 + 0.06 * (i / max(1, n - 1))
        cw, ch = W / z, IMG_H / z
        x0 = min(max(fx - cw / 2, 0), W - cw); y0 = min(max(fy - ch / 2, 0), IMG_H - ch)
        img = ov.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, IMG_H), Image.BILINEAR)
        fr = Image.new("RGB", (W, H)); fr.paste(img, (0, 0)); fr.paste(bar, (0, IMG_H))
        frames.append(fr)
    return frames

hold = int(HOLD * FPS); fade = int(FADE * FPS)
cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
       "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", "-preset", "medium", "-movflags", "+faststart", OUT]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
prev_last = None
total = 0
for idx, (name, cap, keys) in enumerate(SLIDES):
    n = hold + (12 if name in ("intro", "outro") else 0)
    frames = slide_frames(name, cap, keys, n + fade)
    if prev_last is not None:  # fusão com o slide anterior
        for i in range(fade):
            p.stdin.write(Image.blend(prev_last, frames[i], (i + 1) / (fade + 1)).tobytes()); total += 1
    for fr in frames[fade:]:
        p.stdin.write(fr.tobytes()); total += 1
    prev_last = frames[-1]
p.stdin.close(); p.wait()
print(OUT, f"{total / FPS:.1f}s", os.path.getsize(OUT) // 1024, "KB")
