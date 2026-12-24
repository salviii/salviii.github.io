#!/usr/bin/env python3
"""Build RSS subscriptions and the public repository history from source data."""
import argparse
import html
import json
import subprocess
from datetime import datetime, timezone
from email.utils import format_datetime
from pathlib import Path
from urllib.parse import quote, urljoin
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://salvi.world/'
ATOM = 'http://www.w3.org/2005/Atom'
ET.register_namespace('atom', ATOM)


def read(name):
    return json.loads((ROOT / name).read_text())


def utc(value):
    return datetime.fromisoformat(value.replace('Z', '+00:00')).replace(tzinfo=timezone.utc) if len(value) == 10 else datetime.fromisoformat(value.replace('Z', '+00:00')).astimezone(timezone.utc)


def feed(filename, title, description, link, entries):
    root = ET.Element('rss', version='2.0')
    channel = ET.SubElement(root, 'channel')
    for tag, text in [('title', title), ('link', SITE + link), ('description', description), ('language', 'en')]:
        ET.SubElement(channel, tag).text = text
    ET.SubElement(channel, ET.QName(ATOM, 'link'), href=SITE + filename, rel='self', type='application/rss+xml')
    ordered = sorted(entries, key=lambda e: e['date'], reverse=True)
    if ordered:
        ET.SubElement(channel, 'lastBuildDate').text = format_datetime(ordered[0]['date'], usegmt=True)
    for entry in ordered:
        item = ET.SubElement(channel, 'item')
        for tag, text in [('title', entry['title']), ('link', entry['link']), ('description', entry['body']), ('pubDate', format_datetime(entry['date'], usegmt=True))]:
            ET.SubElement(item, tag).text = text
        ET.SubElement(item, 'guid', isPermaLink='false').text = entry['id']
        ET.SubElement(item, 'category').text = entry['category']
    ET.indent(root, space='  ')
    (ROOT / filename).write_bytes(ET.tostring(root, encoding='utf-8', xml_declaration=True) + b'\n')


def history():
    path = ROOT / 'data/change-history.json'
    old = {item['id']: item for item in json.loads(path.read_text())} if path.exists() else {}
    raw = subprocess.check_output(['git', 'log', '--format=COMMIT:%H%x00%aI%x00%s', '--name-only'], cwd=ROOT, text=True)
    current = None
    for line in raw.splitlines():
        if line.startswith('COMMIT:'):
            commit, date, title = line[7:].split('\0', 2)
            current = {'id': commit, 'date': date, 'title': title, 'files': [], 'url': 'https://github.com/salviii/salviii.github.io/commit/' + commit}
            old[commit] = current
        elif line.strip() and current is not None:
            current['files'].append(line)
    path.write_text(json.dumps(sorted(old.values(), key=lambda e: e['date'], reverse=True), ensure_ascii=False, indent=2) + '\n')
    return sorted(old.values(), key=lambda e: e['date'], reverse=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--publish', action='store_true')
    args = parser.parse_args()
    releases = read('data/changelog.json')
    if args.publish:
        for release in releases:
            if release['status'] == 'Local preview':
                release['status'] = 'Published'
        (ROOT / 'data/changelog.json').write_text(json.dumps(releases, ensure_ascii=False, indent=2) + '\n')
    journal = []
    for entry in read('journal.json')['entries']:
        date = datetime.strptime(entry['date'], '%B %d, %Y').replace(tzinfo=timezone.utc)
        title = next((line.strip() for line in entry['body'].splitlines() if line.strip()), entry['date'])[:100]
        body = '<p>' + html.escape(entry['body']).replace('\n', '<br>') + '</p>'
        for index, image in enumerate(entry.get('images', [])):
            src = quote(urljoin(SITE, image), safe=':/?=&%')
            body += '<p><img src="' + html.escape(src, quote=True) + '" alt="Photo ' + str(index + 1) + '" /></p>'
        for song in entry.get('songs', []):
            body += '<p>Music: ' + html.escape(song.get('title', '') + ' — ' + song.get('artist', '')) + '</p>'
        journal.append({'id': 'salvi:journal:' + entry['id'], 'title': title, 'date': date, 'body': body, 'category': 'journal', 'link': SITE + 'journal.html?scrollTo=' + quote(entry['id'])})
    feed('journal.xml', 'salvi.world / journal', 'Writing, photographs, and sounds from Salva’s journal.', 'journal.html', journal)
    records = history()
    updates = list(journal)
    baseline = read('data/feed-settings.json')['historyStartCommit']
    for commit in records:
        if commit['id'] == baseline:
            break
        if commit['title'].startswith(('Update site feeds and changelog history', 'Update public audio library')):
            continue
        body = '<p>' + html.escape(commit['title']) + '</p><ul>' + ''.join('<li>' + html.escape(file) + '</li>' for file in commit['files']) + '</ul>'
        updates.append({'id': 'salvi:commit:' + commit['id'], 'title': 'Site change: ' + commit['title'], 'date': utc(commit['date']), 'body': body, 'category': 'site change', 'link': SITE + 'changelog/#commit-' + commit['id']})
    for release in releases:
        if release['status'] != 'Published':
            continue
        body = ''.join('<h3>' + html.escape(group['title']) + '</h3><ul>' + ''.join('<li>' + html.escape(change) + '</li>' for change in group['changes']) + '</ul>' for group in release['groups'])
        updates.append({'id': 'salvi:release:' + release['id'], 'title': release['title'], 'date': utc(release['date']), 'body': body, 'category': 'site update', 'link': SITE + 'changelog/#' + release['id']})
    for art in read('data/recent-work.json'):
        updates.append({'id': 'salvi:art:' + art['id'], 'title': art['title'], 'date': datetime.strptime(art['date'], '%B %d, %Y').replace(tzinfo=timezone.utc), 'body': '<p>' + html.escape(art['medium']) + '</p><img src="' + SITE.rstrip('/') + art['image'] + '" alt="' + html.escape(art['title'], quote=True) + '" />', 'category': 'art', 'link': SITE + 'art.html#' + art['id']})
    for audio in read('data/audio-library.json')['items']:
        if audio.get('addedAt'):
            updates.append({'id': 'salvi:audio:' + audio['id'], 'title': 'Added to the listening room: ' + audio['title'], 'date': utc(audio['addedAt']), 'body': '<p>' + html.escape(audio['title']) + '</p>', 'category': 'audio', 'link': SITE + 'audio/?listen=' + quote(audio['id'])})
    feed('feed.xml', 'salvi.world / all updates', 'Journal entries, artwork, listening-room additions, and site updates.', '', updates[:])
    print(f"Built journal RSS ({len(journal)} entries), all-updates RSS ({len(updates)} entries), and {len(records)} history records.")


if __name__ == '__main__':
    main()
