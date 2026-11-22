#!/usr/bin/env python3
"""
Prepara as mídias originais da T&C para o site.

Uso:
  python3 scripts/preparar_midias.py <pasta_fotos> <pasta_videos>

- Fotos: gera versões responsivas (480 / 960 / 1440 px) em JPEG progressivo.
  As três fotos da Seleção Pharmapele vieram com a faixa do Instagram
  ("teloeseciaoficial · arraste para o lado") gravada na parte inferior;
  essa faixa é removida por recorte. Nenhum outro tratamento é aplicado.
- Vídeos: apenas remux sem recompressão (-c copy -movflags +faststart),
  para que o navegador comece a reproduzir antes do download completo.
  Imagem, som e duração permanecem idênticos ao arquivo enviado.
- Capas (posters) e miniaturas são quadros reais extraídos do próprio vídeo.
- Logo: extraída do quadro final do vídeo de bastidores (assinatura T&C
  branca sobre preto) e convertida em PNG com transparência.

Arquivos duplicados (ex.: "... - Copia.jpg") são ignorados.
"""
import os, sys, glob, json, subprocess, shutil
from PIL import Image, ImageFilter, ImageOps, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROD = os.path.join(ROOT, "assets", "producoes")
INST = os.path.join(ROOT, "assets", "institucional")

# id (trecho do nome original) -> (evento, recorte inferior em fração)
FOTOS = {
    "569810158": ("multiverso-verisure-2025", 0),
    "569656212": ("multiverso-verisure-2025", 0),
    "572602107": ("multiverso-verisure-2025", 0),
    "571804588": ("multiverso-verisure-2025", 0),
    "716885932": ("selecao-pharmapele-2026", 0.185),
    "716722789": ("selecao-pharmapele-2026", 0.185),
    "715870753": ("selecao-pharmapele-2026", 0.185),
    "576527816": ("conexao-fuiali-3a-edicao", 0),
    "580649572": ("conexao-fuiali-3a-edicao", 0),
    "580729848": ("conexao-fuiali-3a-edicao", 0),
}

# trecho do nome -> (destino, nome do arquivo, segundo da capa)
VIDEOS = {
    "AQO7QTwn": ("producoes/congresso-apaes-pe-3/videos", "apaes-pe-01", 4.5),
    "AQO8_P2p": ("producoes/corrida-pink-2026-granado/videos", "corrida-pink-01", 15.0),
    "AQNIaBb4": ("producoes/evento-nao-identificado-a/videos", "video-01", 33.0),
    "AQO3bg3n": ("institucional/bastidores", "bastidores", 27.0),
}

SIZES = (480, 960, 1440)


def run(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def fotos(src):
    manifest = {}
    for path in sorted(glob.glob(os.path.join(src, "*.jpg"))):
        if "Copia" in os.path.basename(path):
            continue
        key = next((k for k in FOTOS if k in path), None)
        if not key:
            print("ignorado (sem mapeamento):", path)
            continue
        ev, crop = FOTOS[key]
        out = os.path.join(PROD, ev, "fotos")
        os.makedirs(out, exist_ok=True)
        im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
        if crop:
            im = im.crop((0, 0, im.width, round(im.height * (1 - crop))))
        # cor média para placeholder (evita flash branco)
        avg = im.resize((1, 1), Image.BOX).getpixel((0, 0))
        name = f"{ev[:3]}-{key}"
        larguras = [w for w in SIZES if w < im.width] + [im.width]
        for w in larguras:
            r = im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
            r.save(os.path.join(out, f"{name}-{w}.jpg"), quality=82, progressive=True, optimize=True)
        manifest.setdefault(ev, []).append({
            "arquivo": name, "w": im.width, "h": im.height,
            "larguras": larguras,
            "cor": "#%02x%02x%02x" % avg,
        })
        print("foto", ev, name, im.size)
    return manifest


def videos(src):
    manifest = {}
    for path in sorted(glob.glob(os.path.join(src, "*.mp4"))):
        key = next((k for k in VIDEOS if k in path), None)
        if not key:
            continue
        dest, name, t = VIDEOS[key]
        out = os.path.join(ROOT, "assets", dest)
        os.makedirs(out, exist_ok=True)
        mp4 = os.path.join(out, name + ".mp4")
        run("ffmpeg", "-y", "-i", path, "-c", "copy", "-movflags", "+faststart", mp4)
        run("ffmpeg", "-y", "-ss", str(t), "-i", path, "-frames:v", "1", "-vf", "scale=720:-2", "-q:v", "4",
            os.path.join(out, name + "-capa.jpg"))
        run("ffmpeg", "-y", "-ss", str(t), "-i", path, "-frames:v", "1", "-vf", "scale=240:-2", "-q:v", "5",
            os.path.join(out, name + "-mini.jpg"))
        info = json.loads(subprocess.check_output([
            "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
            "stream=width,height:format=duration", "-of", "json", mp4]))
        st = info["streams"][0]
        manifest[name] = {"w": st["width"], "h": st["height"], "duracao": round(float(info["format"]["duration"]), 1)}
        print("video", dest, name, manifest[name])
        if name == "bastidores":
            logo(path)
    return manifest


def logo(video):
    """Extrai a assinatura T&C do quadro final do vídeo institucional."""
    tmp = os.path.join(ROOT, "assets", "img", "logo", "_frame.png")
    run("ffmpeg", "-y", "-sseof", "-1.2", "-i", video, "-frames:v", "1", tmp)
    g = Image.open(tmp).convert("L")
    os.remove(tmp)
    bbox = g.point(lambda v: 255 if v > 60 else 0).getbbox()
    pad = 8
    g = g.crop((bbox[0] - pad, bbox[1] - pad, bbox[2] + pad, bbox[3] + pad))
    # ampliação + suavização + limiar com rampa suave = contorno limpo
    g = g.resize((g.width * 4, g.height * 4), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.2))
    a = g.point(lambda v: max(0, min(255, (v - 70) * 255 // 90)))
    d = os.path.join(ROOT, "assets", "img", "logo")
    for nome, cor in (("tc-assinatura-branca.png", (255, 255, 255)), ("tc-assinatura-azul.png", (10, 27, 61))):
        im = Image.new("RGBA", a.size, cor + (0,))
        im.putalpha(a)
        im.save(os.path.join(d, nome), optimize=True)
    print("logo", a.size)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    m = {"fotos": fotos(sys.argv[1]), "videos": videos(sys.argv[2])}
    with open(os.path.join(ROOT, "scripts", "manifesto-midias.json"), "w") as f:
        json.dump(m, f, indent=1, ensure_ascii=False)
