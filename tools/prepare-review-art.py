from PIL import Image,ImageFilter
from pathlib import Path
from statistics import median
import json
out=Path('dist/assets/review');out.mkdir(parents=True,exist_ok=True)
def clean(image):
    image=image.convert('RGBA');data=[]
    for r,g,b,a in image.getdata():
        # Discard the generated red matte spill, never the green/gold costume.
        if a<96 or (r>100 and g<r*.45 and b<r*.45):data.append((0,0,0,0))
        else:data.append((r,g,b,255))
    image.putdata(data);return image
walk=clean(Image.open('art/archer-walk-v03-source.png'))
def cells(im):
    w,h=im.size
    return [im.crop((round(c*w/8),round(r*h/4),round((c+1)*w/8),round((r+1)*h/4))) for r in range(4) for c in range(8)]
heights=[c.getbbox()[3]-c.getbbox()[1] for c in cells(walk)]
scale=66/median(heights)
for action,im in [('walk',walk),('shoot',clean(Image.open('art/archer-shoot-v03-source.png')))]:
    atlas=Image.new('RGBA',(768,384))
    for i,c in enumerate(cells(im)):
        bounds=c.getbbox();bottom=bounds[3]
        points=[x for y in range(max(0,bottom-19),bottom) for x in range(c.width) if c.getpixel((x,y))[3]>0]
        anchor=median(points) if points else c.width/2
        c=c.resize((round(c.width*scale),round(c.height*scale)),Image.Resampling.BOX)
        rgb=c.convert('RGB').quantize(colors=160,dither=Image.Dither.NONE).convert('RGB');rgb.putalpha(c.getchannel('A').point(lambda a:255 if a>110 else 0))
        atlas.alpha_composite(rgb,(i%8*96+round(48-anchor*scale),i//8*96+round(88-bottom*scale)))
    atlas.save(out/f'archer-{action}.png')
portraits=Path('dist/assets/portraits');portraits.mkdir(exist_ok=True)
ref=Image.open('dist/assets/heroes-atlas-clean.png')
for i in range(6):
    c=ref.crop((i%3*512,i//3*512,i%3*512+512,i//3*512+512))
    c.resize((256,256),Image.Resampling.LANCZOS).save(portraits/f'{i}.png')
(out/'art-notes.json').write_text(json.dumps({'archer':'New pixel-art review: walking and shooting, 8 frames x 4 authored directions. Generated from an LPC pose guide and project character reference; matte cleaned, pivots normalized, resampled to pixel scale.','scope':'This archer is the art benchmark for review. Other playable classes retain their existing LPC sheets.','license':'The generated archer uses the LPC pose guide. Treat the derived walking/shooting sheets as CC-BY-SA-3.0; retain LPC authors and license in assets/lpc.'},indent=2))
