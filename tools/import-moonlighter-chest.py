"""Import the requested chest from the user's installed copy, preserving native pixels.
Requires UnityPy. Never modifies the game installation or saves.
"""
import argparse
import json
from pathlib import Path

import UnityPy
from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument('--source', type=Path, default=Path(r'C:\Program Files (x86)\Steam\steamapps\common\Moonlighter\Moonlighter_Data'))
parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1] / 'dist/isometrico/assets/moonlighter')
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
names = ['iron chest'] + [f'iron_chest_opening_{i}' for i in range(1, 6)]
frames = {}
provenance = []
for filename in ['resources.assets', 'sharedassets0.assets']:
    env = UnityPy.load(str(args.source / filename))
    for obj in env.objects:
        if obj.type.name != 'Sprite':
            continue
        sprite = obj.parse_as_object()
        if sprite.m_Name not in names:
            continue
        image = sprite.image.convert('RGBA')
        offset = sprite.m_RD.textureRectOffset
        original = Image.new('RGBA', (48, 48))
        original.paste(image, (round(offset.x), 48 - round(offset.y) - image.height))
        # One common crop keeps the Unity pivot and the ground line fixed.
        frames[sprite.m_Name] = original.crop((4, 0, 44, 36))
        provenance.append({'name': sprite.m_Name, 'file': filename, 'pathId': obj.path_id,
                           'originalRect': [48, 48], 'commonCrop': [4, 0, 44, 36],
                           'textureOffset': [offset.x, offset.y]})
missing = set(names) - set(frames)
if missing:
    raise RuntimeError(f'Missing sprites: {missing}')
atlas = Image.new('RGBA', (40 * len(names), 36))
for index, name in enumerate(names):
    atlas.paste(frames[name], (index * 40, 0))
atlas.save(args.output / 'iron-chest-native.png')
(args.output / 'provenance.json').write_text(json.dumps({
    'source': 'Moonlighter, locally installed Steam copy',
    'copyright': 'Moonlighter / Digital Sun / 11 bit studios',
    'importReason': 'Explicit user request to use the matching local chest sprite',
    'frameSize': [40, 36], 'frames': names, 'sprites': provenance,
    'processing': 'Native resolution, shared crop, original colors and alpha; no resampling'
}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'Imported {len(names)} native frames to {args.output}')
