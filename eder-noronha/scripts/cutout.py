# Recorte do retrato IMG_0087 (fundo de estúdio) sem IA generativa:
# modelo de cor do fundo + GrabCut + alpha matting (pymatting) + descontaminação de cor.
# Uso: pip install opencv-python-headless pymatting scipy
#      python3 scripts/cutout.py originals/IMG_0087.JPG assets/cutouts/IMG_0087-recorte.png 1600
import sys, numpy as np, cv2
from scipy import ndimage as ndi
from pymatting import estimate_alpha_cf, estimate_foreground_ml

src, out = sys.argv[1], sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
img = cv2.imread(src, cv2.IMREAD_COLOR)
h0, w0 = img.shape[:2]
img = cv2.resize(img, (W, round(h0 * W / w0)), interpolation=cv2.INTER_AREA)
H = img.shape[0]
lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)

# 1) Modelo de fundo: superfície quadrática ajustada às bordas laterais/superiores
yy, xx = np.mgrid[0:H, 0:W]
band = 40
samp = np.zeros((H, W), bool)
samp[:band, :] = True; samp[:int(H*0.85), :band] = True; samp[:int(H*0.85), -band:] = True
samp[: int(H * 0.16), int(W * 0.8):] = False  # marca d'água fora da amostra
def design(x, y):
    x = x / W; y = y / H
    return np.stack([np.ones_like(x), x, y, x*x, y*y, x*y], -1)
A = design(xx[samp].astype(np.float32), yy[samp].astype(np.float32))
bg = np.zeros_like(lab)
D = design(xx.astype(np.float32), yy.astype(np.float32)).reshape(-1, 6)
for c in range(3):
    coef, *_ = np.linalg.lstsq(A, lab[..., c][samp], rcond=None)
    bg[..., c] = (D @ coef).reshape(H, W)
dist = np.sqrt(((lab - bg) ** 2) * np.array([0.6, 1.4, 1.4])).sum(-1) if False else np.sqrt((((lab - bg) ** 2) * np.array([0.6, 1.4, 1.4])).sum(-1))

# 2) Máscara inicial + GrabCut
fg0 = dist > 14
fg0 = ndi.binary_opening(fg0, iterations=2)
lbl, n = ndi.label(fg0)
sizes = ndi.sum(fg0, lbl, range(1, n + 1))
fg0 = lbl == (np.argmax(sizes) + 1)           # maior componente: o artista (descarta a marca d'água)
fg0 = ndi.binary_fill_holes(fg0)
gc = np.full((H, W), cv2.GC_PR_BGD, np.uint8)
gc[ndi.binary_erosion(fg0, iterations=12)] = cv2.GC_FGD
gc[fg0 & ~ndi.binary_erosion(fg0, iterations=12)] = cv2.GC_PR_FGD
gc[~ndi.binary_dilation(fg0, iterations=25)] = cv2.GC_BGD
bgdM = np.zeros((1, 65), np.float64); fgdM = np.zeros((1, 65), np.float64)
cv2.grabCut(img, gc, None, bgdM, fgdM, 4, cv2.GC_INIT_WITH_MASK)
fg = np.isin(gc, [cv2.GC_FGD, cv2.GC_PR_FGD])
lbl, n = ndi.label(fg)
sizes = ndi.sum(fg, lbl, range(1, n + 1))
fg = lbl == (np.argmax(sizes) + 1)
# preenche só buracos pequenos (bordado, relógio); vãos reais entre braço e corpo ficam abertos
holes = ndi.binary_fill_holes(fg) & ~fg
hl, hn = ndi.label(holes)
for i in range(1, hn + 1):
    m = hl == i
    in_hair = np.argwhere(m)[:, 0].mean() < H * 0.2
    if (m.sum() < 0.002 * H * W and not in_hair) or dist[m].mean() > 14:
        fg |= m

# 3) Trimap + alpha matting (bordas e fios de cabelo)
k = max(3, W // 220)
sure_fg = ndi.binary_erosion(fg, iterations=k)
sure_bg = ~ndi.binary_dilation(fg, iterations=k)
# topo (cabelo): faixa de incerteza mais larga
top = np.zeros_like(fg); top[: int(H * 0.2)] = True
sure_bg &= ~(top & ndi.binary_dilation(fg, iterations=k * 3))
sure_fg &= ~(top & ~ndi.binary_erosion(fg, iterations=k * 2))
tri = np.full((H, W), 0.5); tri[sure_fg] = 1; tri[sure_bg] = 0
# cabelo: pixels com a cor do fundo entre as mechas são fundo certo
hair_bg = top & (dist < 7) & ~ndi.binary_erosion(fg, iterations=k * 6)
tri[hair_bg] = 0
# o corpo encosta na borda inferior: mantém opaco ali
tri[-3:, :][fg[-3:, :]] = 1
rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB).astype(np.float64) / 255
alpha = estimate_alpha_cf(rgb, tri)
alpha = np.clip(alpha, 0, 1)
alpha[alpha < 0.03] = 0; alpha[alpha > 0.97] = 1
# 4) Descontaminação de cor (remove o halo cinza sem alterar as cores do artista)
fgc = estimate_foreground_ml(rgb, alpha)
outimg = np.dstack([np.clip(fgc, 0, 1), alpha])
outimg = (outimg * 255 + 0.5).astype(np.uint8)
# recorta até a caixa do artista
ys, xs = np.where(alpha > 0.02)
pad = 8
y0, y1 = max(0, ys.min() - pad), H
x0, x1 = max(0, xs.min() - pad), min(W, xs.max() + pad)
outimg = outimg[y0:y1, x0:x1]
cv2.imwrite(out, cv2.cvtColor(outimg, cv2.COLOR_RGBA2BGRA))
print(out, outimg.shape)
