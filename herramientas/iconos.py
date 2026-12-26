"""Genera los iconos PNG de Lumbre (necesita Pillow). Uso: python herramientas/iconos.py"""
from pathlib import Path
from PIL import Image, ImageDraw

SAL = Path(__file__).resolve().parent.parent / "iconos"
N = 1024


def curva(inicio, tramos, esc, dy):
    pts, p0 = [], inicio
    for a, b, c in tramos:
        for i in range(41):
            t = i / 40
            x, y = (sum(k * p[j] for k, p in zip(((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3), (p0, a, b, c))) for j in (0, 1))
            pts.append((N / 2 + x * esc, N * dy + y * esc))
        p0 = c
    return pts


LLAMAS = [
    ("#ff5a3c", (0, -108), [((8, -80), (40, -66), (36, -30)), ((34, -8), (18, 0), (0, 0)), ((-18, 0), (-36, -8), (-36, -32)), ((-36, -50), (-24, -56), (-20, -74)), ((-10, -66), (-10, -58), (-8, -54)), ((-2, -70), (-6, -90), (0, -108))]),
    ("#ff9a3d", (4, -76), [((8, -58), (25, -48), (23, -24)), ((22, -6), (12, 0), (0, 0)), ((-12, 0), (-22, -8), (-22, -26)), ((-22, -40), (-12, -44), (-9, -54)), ((-3, -48), (-2, -44), (-2, -40)), ((4, -52), (2, -64), (4, -76))]),
    ("#ffe38a", (1, -42), [((4, -32), (13, -26), (12, -13)), ((11, -3), (6, 0), (0, 0)), ((-6, 0), (-12, -4), (-12, -14)), ((-12, -24), (-3, -28), (1, -42))]),
]


def icono(escala, redondo):
    im = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, N - 1, N - 1), 230 if redondo else 0, fill="#17595a")
    base = 0.5 + 54 * escala / N  # la llama mide 108 y queda centrada
    for color, ini, tramos in LLAMAS:
        d.polygon(curva(ini, tramos, escala, base), fill=color)
    return im


SAL.mkdir(exist_ok=True)
for nombre, lado, escala, redondo in (("192", 192, 6.6, True), ("512", 512, 6.6, True), ("180", 180, 6.4, False), ("512-mascara", 512, 5.2, False)):
    icono(escala, redondo).resize((lado, lado), Image.LANCZOS).save(SAL / f"{nombre}.png")
print("iconos listos en", SAL)
