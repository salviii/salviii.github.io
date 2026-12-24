#!/usr/bin/env python3
"""Merge newly visible public profile items without dropping the existing library.

No credentials or unofficial account APIs. Public profile pages expose a limited
recent list, so this job never treats an absent item as a deletion.
"""
from datetime import datetime, timezone
import concurrent.futures
import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / 'data/audio-library.json'


def request(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (compatible; SalviLibrary/1.0)'})
    with urllib.request.urlopen(req, timeout=25) as response:
        return response.read().decode('utf-8')


def profile_items(provider, url):
    source = request(url)
    found = []
    if provider == 'spotify':
        for match in re.finditer(r'<a\b[^>]*href="(?:https://open\.spotify\.com)?/playlist/([A-Za-z0-9]{22})"[^>]*>(.*?)</a>', source, re.S):
            title = html.unescape(re.sub('<[^>]+>', '', match[2])).strip()
            if title and re.match(r'^liquiid\s+(?:rad[i]+o|metal)\b', title, re.I):
                found.append({'id': 'spotify-' + match[1], 'provider': provider, 'kind': 'playlist', 'title': title, 'url': 'https://open.spotify.com/playlist/' + match[1]})
    else:
        for match in re.finditer(r'<a\b[^>]*itemprop="url"[^>]*href="(/sli-songs/[^"/]+)"[^>]*>(.*?)</a>', source, re.S):
            title = html.unescape(re.sub('<[^>]+>', '', match[2])).strip()
            if title:
                found.append({'id': 'soundcloud-' + match[1].rsplit('/', 1)[-1], 'provider': provider, 'kind': 'original', 'title': title, 'url': 'https://soundcloud.com' + match[1]})
    if not found:
        raise RuntimeError(f'{provider}: profile returned no public items; keeping saved library')
    return found


def artwork(item):
    endpoint = 'https://open.spotify.com/oembed' if item['provider'] == 'spotify' else 'https://soundcloud.com/oembed'
    try:
        data = json.loads(request(endpoint + '?' + urllib.parse.urlencode({'url': item['url'], 'format': 'json'})))
        if data.get('thumbnail_url'):
            item['artwork'] = data['thumbnail_url']
        item['author'] = data.get('author_name', item.get('author', 'Salva'))
    except Exception as error:
        print(f"Artwork unavailable for {item['id']}: {type(error).__name__}")
    return item


def main():
    data = json.loads(CATALOG.read_text())
    existing = {item['id']: item for item in data['items']}
    discovered = []
    for provider, key in [('spotify', 'spotifyProfile'), ('soundcloud', 'soundcloudProfile')]:
        try:
            discovered.extend(profile_items(provider, data[key]))
        except Exception as error:
            print(f'{provider}: {error}')
    if not discovered:
        raise SystemExit('Neither public profile could be read; library was not changed.')
    new_ids = [item['id'] for item in discovered if item['id'] not in existing]
    for item in discovered:
        existing[item['id']] = {**existing.get(item['id'], {}), **item}
        if item['id'] in new_ids:
            existing[item['id']]['addedAt'] = datetime.now(timezone.utc).isoformat()
    needs_art = [item for item in existing.values() if not item.get('artwork')]
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        for item in pool.map(artwork, needs_art):
            existing[item['id']] = item
    # Keep the curated order; newly discovered material goes first.
    order = new_ids + [item['id'] for item in data['items']]
    data['items'] = [existing[item_id] for item_id in dict.fromkeys(order)]
    CATALOG.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    print(f"Library: {len(data['items'])} items; {len(new_ids)} additions")


if __name__ == '__main__':
    main()
