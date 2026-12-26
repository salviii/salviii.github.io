"""Guard the character's skin, rig and paintable garment UVs."""
import json
import struct
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


def glb(path):
    raw = path.read_bytes()
    size = struct.unpack_from('<I', raw, 12)[0]
    return json.loads(raw[20:20 + size]), raw[28 + size:]


class ClosetModelTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original, cls.original_bytes = glb(ROOT / 'hero.glb')
        cls.closet, cls.closet_bytes = glb(ROOT / 'assets/salva-closet.glb')

    def test_original_mesh_data_and_animation_are_preserved(self):
        self.assertTrue(self.closet_bytes.startswith(self.original_bytes))
        for key in ('nodes', 'skins', 'animations', 'scenes'):
            self.assertEqual(self.closet.get(key), self.original.get(key))

    def test_skin_hair_eyes_and_shoes_are_not_editable(self):
        clothing = {3, 7, 10}
        for i, material in enumerate(self.original['materials']):
            if i not in clothing:
                self.assertEqual(self.closet['materials'][i], material)
        for original, editable in zip(self.original['meshes'][0]['primitives'], self.closet['meshes'][0]['primitives']):
            if original['material'] not in clothing:
                self.assertEqual(editable, original)

    def test_clothes_have_non_degenerate_uvs_and_keep_skin_weights(self):
        names = {'closet-shirt', 'closet-sleeves', 'closet-shorts'}
        self.assertEqual({m['name'] for m in self.closet['materials'] if m['name'].startswith('closet-')}, names)
        for primitive in self.closet['meshes'][0]['primitives']:
            if self.closet['materials'][primitive['material']]['name'] not in names:
                continue
            attributes = primitive['attributes']
            self.assertIn('JOINTS_0', attributes)
            self.assertIn('WEIGHTS_0', attributes)
            uv = self.closet['accessors'][attributes['TEXCOORD_0']]
            positions = self.closet['accessors'][attributes['POSITION']]
            self.assertEqual(uv['count'], positions['count'])
            view = self.closet['bufferViews'][uv['bufferView']]
            points = list(struct.iter_unpack('<ff', self.closet_bytes[view['byteOffset']:view['byteOffset'] + view['byteLength']]))
            self.assertGreater(len(set(points)), 10)
            self.assertTrue(all(0 <= v <= 1 for _, v in points))


if __name__ == '__main__':
    unittest.main()
