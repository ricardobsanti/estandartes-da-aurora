"""Extract and composite licensed authored animation layers; retain provenance."""
import zipfile,io,pathlib,json
from PIL import Image
root=pathlib.Path('dist/assets/wild-boar');root.mkdir(parents=True,exist_ok=True)
z=zipfile.ZipFile('art/wild-boar.zip')
(root/'AUTHORS.txt').write_bytes(z.read('Wild Boar/Read Me.txt'))
parts=['Flank Armor Straps','Leg Guard Straps','Backplate Straps','Rump Armor Straps','Flank Armor','Leg Guards','Headpiece','Backplate','Rump Armor','Spikes']
for action in ['Stand','Walk','Attack','Die']:
    raw=z.read(f'Wild Boar/Boar/Boar {action}.png');(root/f'{action.lower()}.png').write_bytes(raw)
    image=Image.open(io.BytesIO(raw)).convert('RGBA')
    for part in parts:
        name=f'Wild Boar/Armor/{action}/{part} {action}.png'
        layer=z.read(name);source=root/'sources'/action;source.mkdir(parents=True,exist_ok=True)
        (source/f'{part}.png').write_bytes(layer)
        image=Image.alpha_composite(image,Image.open(io.BytesIO(layer)).convert('RGBA'))
    image.save(root/f'boss-{action.lower()}.png')
    # Palette variants preserve every authored pose and the alpha channel.
    base=Image.open(io.BytesIO(raw)).convert('RGBA')
    for variant in ['moss','ash']:
        pixels=[]
        for r,g,b,a in base.getdata():
            if variant=='moss':pixels.append((int(r*.78),min(255,int(g*1.13)),int(b*.78),a))
            else:
                light=int((r+g+b)/3);pixels.append((int(light*.88),light,min(255,int(light*1.08)),a))
        recolor=Image.new('RGBA',base.size);recolor.putdata(pixels);recolor.save(root/f'{variant}-{action.lower()}.png')
(root/'provenance.json').write_text(json.dumps({'source':'https://opengameart.org/content/lpc-wild-boar','download':'https://opengameart.org/sites/default/files/wild_boar_0.zip','license':'CC-BY-SA-3.0','modification':'Boss variants composite modular armor over original boar. Base animations unchanged.'},indent=2))
