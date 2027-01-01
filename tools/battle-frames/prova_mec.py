# python prova_mec.py modulo peça saida.png [colunas] [zoom] → folha de conferência dos quadros de uma peça
import sys, importlib
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
M = importlib.import_module(sys.argv[1])


def um(j):
    f, a, ax, ay = j
    return getattr(M, f)(*a)


if __name__ == '__main__':
    L = [j for n in sys.argv[2].split(',') for j in M.PECAS[n]]
    cols, k = int(sys.argv[4]) if len(sys.argv) > 4 else 8, int(sys.argv[5]) if len(sys.argv) > 5 else 2
    with ProcessPoolExecutor(6) as ex:
        ims = list(ex.map(um, L))
    B = [i.getbbox() for i in ims]
    print("vazios:", [n for n, q in enumerate(B) if not q])
    B = [q for q in B if q]
    b = (min(q[0] for q in B) - 2, min(q[1] for q in B) - 2, max(q[2] for q in B) + 2, max(q[3] for q in B) + 2)
    ims = [i.crop(b) for i in ims]
    w, h = max(i.width for i in ims), max(i.height for i in ims)
    f = Image.new('RGBA', (w * cols, h * -(-len(ims) // cols)), (52, 62, 96, 255))
    for i, im in enumerate(ims):
        f.alpha_composite(im, (i % cols * w, i // cols * h))
    f.resize((f.width * k, f.height * k), 0).save(sys.argv[3])
    print(len(ims), (w, h))
