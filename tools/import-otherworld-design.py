"""Curate the installed Otherworld Legends 3.8.0 environment for local Aurora design work.
Input is the inspected extraction in Otherworld-Legends-Analise. Never resamples pixels.
"""
from pathlib import Path
import json
from PIL import Image
import UnityPy
SOURCE=Path(r'C:\Projetos\Otherworld-Legends-Analise')
DEST=Path(__file__).resolve().parents[1]/'dist/isometrico/assets/otherworld'
DEST.mkdir(parents=True,exist_ok=True)
sprites=json.loads((SOURCE/'inventory/eu-sprites.json').read_text(encoding='utf8'))
textures=json.loads((SOURCE/'inventory/design-objects.json').read_text(encoding='utf8'))
wanted={'armour2':'guardian','decoration_EU(2)_0':'stoneBase','decoration_EU(2)_1':'herald','decoration_EU(2)_2':'lancer','decoration_EU(2)_3':'chair','decoration_EU(2)_4':'stool','decoration_EU(2)_5':'bones','decoration_EU(2)_6':'desk','decoration_EU(2)_7':'altar','decoration_EU(2)_8':'barrel','decoration_EU(2)_9':'barrelRed','decoration_EU_0':'skull','flask_00':'urn','flask_01':'urnSmall','sculptures_base_0':'reliquary'}
for n in [0,1,6,7,8,10,11,13,15]:wanted[f'wall_eu2_{n}']=f'wall{n}'
for n in range(12):wanted[f'sculptures_{n:02}']=f'effigy{n}'
for n in range(16):wanted[f'torch_{n}']=f'torch{n}'
wanted['torch_base']='torchStand'
manifest={'source':'Otherworld Legends / ChillyRoom, installed Android 3.8.0, com.chillyroom.zhmr.gp','processing':'Original pixels/colors/alpha; transparent padding trimmed for feet; native floor crops; no resampling. Composition is Aurora-specific.','sprites':{}}
def save(key,row,source_file,crop=None,trim=True):
 im=Image.open(source_file).convert('RGBA');box=crop or (im.getbbox() if trim else None)
 if box:im=im.crop(box)
 im.save(DEST/f'{key}.png');manifest['sprites'][key]={'file':f'{key}.png','name':row['name'],'bundle':row['bundle'] if 'bundle'in row else row.get('source'),'pathId':row['id'],'size':list(im.size),'crop':list(box) if box else None}
for r in sprites:
 if r['name']in wanted:save(wanted[r['name']],r,SOURCE/r['file'])
 if r['name']=='decoration_EU(2)_3':save('crate',r,SOURCE/r['file'],(0,r['size'][1]-20,r['size'][0],r['size'][1]),False)
for n in [0,1,2]:
 r=next(r for r in textures if r['type']=='Texture2D'and r.get('name')==f'floor_eu{n}' and 'preview'in r)
 save(f'floor{n}',r,SOURCE/r['preview'],(0,0,64,64),False)
env=UnityPy.load(str(SOURCE/'bundles/ea687aa97e30787c.bundle'))
for o in env.objects:
 if o.type.name=='Sprite':
  d=o.read()
  if d.m_Name not in ['fountain_smallbase(1)_0','fountain_smallbase(1)_1']:continue
  temp=SOURCE/'previews/basin-import.png';d.image.save(temp)
  save('basin' if d.m_Name.endswith('_0') else 'basinFoot',{'name':d.m_Name,'bundle':'ea687aa97e30787c.bundle','id':o.path_id},temp)
missing=set(wanted.values())-set(manifest['sprites'])
if missing:raise RuntimeError(str(missing))
(DEST/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print('Imported',len(manifest['sprites']),'native environment sprites')
