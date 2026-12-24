"""Check the exported model, then encode only the three stills for the web."""
from pathlib import Path
import json
import struct
import subprocess
import sys

root = Path(__file__).resolve().parent
folder = Path(sys.argv[1])
cameras = json.loads((root / 'cameras.json').read_text())
model = folder / 'Red-Hill.glb'
with model.open('rb') as stream:
    magic, version, size, length, kind = struct.unpack('<4s4I', stream.read(20))
    assert (magic, version, kind) == (b'glTF', 2, 0x4e4f534a)
    assert size == model.stat().st_size
    doc = json.loads(stream.read(length))
    assert len(doc['cameras']) == len(cameras)
    assert not any('uri' in b for b in doc['buffers'])
    assert {m['name'] for m in doc['meshes']} >= {'Terrace', 'Reflecting pool', 'Pavilion', 'Joinery', 'Hearth', 'Woodland', 'Shrub border', 'Understorey'}
    print('Triangles',sum(doc['accessors'][p['indices']]['count']//3 for m in doc['meshes'] for p in m['primitives']))
for name in cameras:
    image = folder / (name + '.jpg')
    mean = float(subprocess.check_output(['convert',str(image),'-colorspace','Gray','-format','%[fx:mean]','info:']))
    if mean<0.08 or mean>0.9:
        raise ValueError(f'Check {name}: unexpected frame exposure ({mean:.3f})')
for name in cameras:
    src = folder / (name + '.jpg')
    dst = root.parent / 'assets' / 'gardens' / 'red-hill' / ('rh-' + name.lower() + '.webp')
    subprocess.run(['convert', str(src), '-quality', '82', str(dst)], check=True)
    print(name, dst.stat().st_size)
