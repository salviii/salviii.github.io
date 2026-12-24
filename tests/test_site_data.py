import json
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('sync_audio', ROOT / 'scripts/sync-audio-library.py')
sync_audio = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync_audio)


class PublicCatalogTests(unittest.TestCase):
    def test_profile_recommendations_are_not_imported(self):
        source = '<a href="/playlist/37i9dQZF1CKMFBxUbxRIAg"><span>Your All-Time Top Songs</span></a><a href="/playlist/35P7sPi9HTI3lIG0FWcCxj"><span>liquiid radiio #27</span></a>'
        with patch.object(sync_audio, 'request', return_value=source):
            items = sync_audio.profile_items('spotify', 'https://open.spotify.com/user/example')
        self.assertEqual([item['title'] for item in items], ['liquiid radiio #27'])

    def test_missing_profile_items_fail_instead_of_becoming_deletions(self):
        with patch.object(sync_audio, 'request', return_value='<p>Sign in</p>'):
            with self.assertRaises(RuntimeError):
                sync_audio.profile_items('spotify', 'https://open.spotify.com/user/example')

    def test_soundcloud_does_not_import_other_artists(self):
        source = '<a itemprop="url" href="/other-artist/song">Other</a><a itemprop="url" href="/sli-songs/castle">CASTLE &amp; friends</a>'
        with patch.object(sync_audio, 'request', return_value=source):
            items = sync_audio.profile_items('soundcloud', 'https://soundcloud.com/sli-songs')
        self.assertEqual([item['title'] for item in items], ['CASTLE & friends'])

    def test_feed_links_and_identifiers_are_complete(self):
        journal = ET.parse(ROOT / 'journal.xml').findall('./channel/item')
        expected = len(json.loads((ROOT / 'journal.json').read_text())['entries'])
        self.assertEqual(len(journal), expected)
        self.assertEqual(len({item.findtext('guid') for item in journal}), expected)
        self.assertTrue(all(item.findtext('pubDate') and item.findtext('link').startswith('https://salvi.world/journal.html?scrollTo=') for item in journal))
        self.assertTrue(all(item.findtext('description') for item in journal))


if __name__ == '__main__':
    unittest.main()
