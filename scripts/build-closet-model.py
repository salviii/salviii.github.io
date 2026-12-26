#!/usr/bin/env python3
"""Add paintable clothing UVs to a copy of the user's character; preserve skin/rig."""
import json
import math
import struct
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / 'hero.glb').read_bytes()
length = struct.unpack_from('<I', source, 12)[0]
model = json.loads(source[20:20 + length])
binary = bytearray(source[28 + length:])
parts = {10: 'closet-shirt', 7: 'closet-sleeves', 3: 'closet-shorts'}
components = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
widths = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def records(index):
    accessor = model['accessors'][index]
    view = model['bufferViews'][accessor['bufferView']]
    code, size = components[accessor['componentType']]
    size *= widths[accessor['type']]
    start = view.get('byteOffset', 0) + accessor.get('byteOffset', 0)
    stride = view.get('byteStride', size)
    return [bytes(binary[start + i * stride:start + i * stride + size]) for i in range(accessor['count'])]


def append(raw, template, count, minimum=None, maximum=None):
    binary.extend(b'\0' * (-len(binary) % 4))
    view = len(model['bufferViews'])
    model['bufferViews'].append({'buffer': 0, 'byteOffset': len(binary), 'byteLength': len(raw), 'target': 34962})
    binary.extend(raw)
    accessor = {k: v for k, v in template.items() if k in ('componentType', 'type', 'normalized')}
    accessor.update(bufferView=view, count=count)
    if minimum is not None:
        accessor.update(min=minimum, max=maximum)
    index = len(model['accessors'])
    model['accessors'].append(accessor)
    return index


for mesh in model['meshes']:
    for primitive in mesh['primitives']:
        material = primitive.get('material')
        if material not in parts:
            continue
        attrs = primitive['attributes']
        positions = [struct.unpack('<fff', r) for r in records(attrs['POSITION'])]
        index_accessor = model['accessors'][primitive['indices']]
        code = components[index_accessor['componentType']][0]
        indices = [struct.unpack('<' + code, r)[0] for r in records(primitive['indices'])]
        low = min(p[1] for p in positions)
        high = max(p[1] for p in positions)
        uvs = []
        for start in range(0, len(indices), 3):
            triangle = []
            for index in indices[start:start + 3]:
                x, y, z = positions[index]
                triangle.append([(math.atan2(x, z) / (2 * math.pi) + .5), (y - low) / (high - low)])
            if max(uv[0] for uv in triangle) - min(uv[0] for uv in triangle) > .5:
                for uv in triangle:
                    if uv[0] < .5:
                        uv[0] += 1
            uvs.extend(triangle)
        new_attrs = {}
        for name, accessor_index in attrs.items():
            if name.startswith('TEXCOORD_'):
                continue
            accessor = model['accessors'][accessor_index]
            rows = records(accessor_index)
            new_attrs[name] = append(b''.join(rows[i] for i in indices), accessor, len(indices), accessor.get('min'), accessor.get('max'))
        new_attrs['TEXCOORD_0'] = append(b''.join(struct.pack('<ff', *uv) for uv in uvs), {'componentType': 5126, 'type': 'VEC2'}, len(uvs))
        primitive['attributes'] = new_attrs
        primitive.pop('indices')
        model['materials'][material]['name'] = parts[material]
model['buffers'][0]['byteLength'] = len(binary)
binary.extend(b'\0' * (-len(binary) % 4))
encoded = json.dumps(model, separators=(',', ':')).encode()
encoded += b' ' * (-len(encoded) % 4)
output = struct.pack('<4sII', b'glTF', 2, 28 + len(encoded) + len(binary))
output += struct.pack('<II', len(encoded), 0x4E4F534A) + encoded
output += struct.pack('<II', len(binary), 0x004E4942) + binary
(ROOT / 'assets/salva-closet.glb').write_bytes(output)
print('Built paintable character:', len(output), 'bytes; clothing only:', ', '.join(parts.values()))
