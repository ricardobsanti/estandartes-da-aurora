"""Extract a coherent native-pixel environment from the local Moonlighter copy."""
import json
from pathlib import Path
import UnityPy

source = Path(r'C:\Program Files (x86)\Steam\steamapps\common\Moonlighter\Moonlighter_Data')
output = Path(__file__).resolve().parents[1] / 'dist/isometrico/assets/moonlighter/environment'
output.mkdir(parents=True, exist_ok=True)
wanted = {
    'background': 'background', 'backgroundWalls': 'walls',
    'Dungeon1_Detail_Moss1': 'moss1', 'Dungeon1_Detail_Moss2': 'moss2',
    'Dungeon1_Detail_Shelf1': 'shelf1', 'Dungeon1_Detail_Shelf2': 'shelf2',
    'Dungeon1_Detail_Shelf3': 'shelf3', 'Dungeon1_Detail_Shelf4': 'shelf4',
    'Dungeon1_Detail_Paper1': 'paper1', 'Dungeon1_Detail_Paper2': 'paper2',
    'Dungeon1_Detail_Crack1': 'crack1', 'Dungeon1_Detail_Crack2': 'crack2',
    'Golem_Camp_TableBook': 'table', 'Golem_Camp_Chair': 'chair', 'candles': 'candles',
    'Camp_Barrel': 'barrel', 'Camp_BrokenTable': 'brokenTable', 'Camp_Chair': 'campChair',
    'Camp_WoodChips_1': 'woodChips1', 'Camp_WoodChips_2': 'woodChips2', 'Camp_WoodChips_4': 'woodChips4',
    'golem_basic_doors1': 'doorClosed', 'golem_basic_doors7': 'doorOpen',
}
for n in range(1, 5):
    wanted[f'Dungeon1_Detail_Fountain1_{n}'] = f'fountain{n}'
    wanted[f'Dungeon1_Detail_Fountain2_{n}'] = f'spout{n}'
env = UnityPy.load(str(source / 'resources.assets'))
manifest = {'source': 'Moonlighter / Digital Sun / 11 bit studios, local Steam installation',
            'processing': 'Native pixels, original colors and alpha, no resampling', 'sprites': {}}
for obj in env.objects:
    if obj.type.name == 'Sprite':
        sprite = obj.parse_as_object()
        if sprite.m_Name not in wanted:
            continue
        key = wanted[sprite.m_Name]
        image = sprite.image.convert('RGBA')
        image.save(output / f'{key}.png')
        manifest['sprites'][key] = {'file': f'{key}.png', 'name': sprite.m_Name,
                                    'pathId': obj.path_id, 'size': list(image.size), 'assetFile': 'resources.assets'}
    elif obj.type.name == 'Texture2D' and obj.path_id == 70:
        atlas = obj.parse_as_object().image.convert('RGBA')
        for key, box in {'rock1': (86,40,108,61), 'rock2': (46,97,77,126),
                         'pebbles': (57,37,80,61), 'rockSmall': (83,107,105,125)}.items():
            image = atlas.crop(box)
            image.save(output / f'{key}.png')
            manifest['sprites'][key] = {'file': f'{key}.png', 'name': 'SpriteAtlasTexture-dungeon_golem_obstacle',
                                        'pathId': 70, 'crop': list(box), 'size': list(image.size), 'assetFile': 'resources.assets'}
missing = set(wanted.values()) - set(manifest['sprites'])
if missing:
    raise RuntimeError(f'Missing environment sprites: {missing}')
env = UnityPy.load(str(source / 'sharedassets3.assets'))
for obj in env.objects:
    if obj.type.name != 'Sprite':
        continue
    sprite = obj.parse_as_object()
    if not sprite.m_Name.startswith('DungeonEntrance_Grass1_'):
        continue
    index = int(sprite.m_Name.rsplit('_', 1)[1])
    key = f'grass{index}'
    image = sprite.image.convert('RGBA')
    image.save(output / f'{key}.png')
    manifest['sprites'][key] = {'file': f'{key}.png', 'name': sprite.m_Name, 'pathId': obj.path_id,
                                'size': list(image.size), 'assetFile': 'sharedassets3.assets'}
(output / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print(f'Imported {len(manifest["sprites"])} native environment assets')
