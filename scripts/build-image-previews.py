#!/usr/bin/env python3
"""Generate site image previews, reusing the existing Journal catalogue."""
import json
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
journal = json.loads((ROOT / 'data/journal-image-previews.json').read_text())
journal_paths = {('/' + p.lstrip('/')) for p in journal}
jobs = []
for folder in ('assets', 'images'):
    for path in sorted((ROOT / folder).rglob('*')):
        relative = '/' + path.relative_to(ROOT).as_posix()
        if (path.suffix.lower() not in {'.jpg', '.jpeg', '.png', '.webp', '.avif'}
                or relative in journal_paths or '/spawn-scroll/' in relative):
            continue
        jobs.append({'url': relative, 'path': str(path)})
with tempfile.TemporaryDirectory() as temporary:
    source = Path(temporary) / 'jobs.json'
    source.write_text(json.dumps(jobs))
    subprocess.run(['swift', str(ROOT / 'scripts/build-journal-previews.swift'),
                    str(source), str(ROOT / 'data/image-previews.json')], check=True)
