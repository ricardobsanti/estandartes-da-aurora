"""Assemble the licensed LPC layers; recolor clothing without touching skin."""
from PIL import Image
import pathlib,json,colorsys
root=pathlib.Path('dist/assets/lpc');manifest=json.loads((root/'manifest.json').read_text())
def tint(image,hue,sat,light=1):
    result=Image.new('RGBA',image.size);pixels=[]
    for r,g,b,a in image.getdata():
        if not a:pixels.append((0,0,0,0));continue
        _,_,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
        rgb=colorsys.hsv_to_rgb(hue,sat,min(1,v*light));pixels.append(tuple(round(x*255) for x in rgb)+(a,))
    result.putdata(pixels);return result
for class_id,layers in enumerate(manifest['heroes']):
    atlas=Image.new('RGBA',(832,1344))
    for name in layers:
        layer=Image.open(root/name).convert('RGBA')
        if class_id==2 and any(n in name for n in ['longsleeve','robe_skirt','cloth_hood']):layer=tint(layer,.69,.42,1.15)
        if class_id==3 and 'robe_skirt' in name:layer=tint(layer,.12,.13,1.65)
        if class_id==4 and 'longsleeve' in name:layer=tint(layer,.74,.4,1.05)
        if class_id==1 and 'teal_tunic' in name:layer=tint(layer,.29,.42,.95)
        atlas=Image.alpha_composite(atlas,layer)
    atlas.save(root/f'hero-{class_id}.png')
(root/'MODIFICATIONS.md').write_text('''# Local compositions\n\nThe six hero-*.png sheets compose the original animation layers listed in manifest.json. Mage clothing is recolored indigo, cleric skirt ivory, rogue shirt purple and archer tunic green. Frame positions and authored animation drawings are unchanged.\n\nCompositions and recolors: Estandartes da Aurora project, 2026. Original authors are retained in AUTHORS.txt; original layers and upstream commit are included. These adapted image sheets are distributed under CC-BY-SA 3.0, as are the original assets. See cc-by-sa-3.0.txt.\n''',encoding='utf8')
