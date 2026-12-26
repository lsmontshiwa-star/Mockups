"""Moves a heavy preview's films and pictures off GitHub Pages (1 GB limit) onto Cloudflare Pages.

The page itself stays at digitalswitch.co.za/local/<slug>/, so links already sent keep working. Its media
goes to the `previews` branch, which the free Cloudflare Pages project "ds-previews" publishes, and the
page is rewritten to load it from there. Fonts, scripts, icons and og pictures stay beside the page.

Run after copying a fresh build into local/<slug>/ (it is safe to run again):
  git fetch origin previews && git worktree add ../previews previews      (once)
  python3 tools/offload_media.py <slug> [<slug> ...]
Then push `previews` first, wait until its files load, and push main after it.
Do not offload giftplumbing: giftplumbing.co.za is built from that folder.
"""
import argparse, hashlib, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MEDIA = {'.mp4', '.webm', '.webp', '.png', '.jpg', '.jpeg', '.gif'}
FILMS = {'.mp4', '.webm'}  # iPhones only play these when the host answers byte-range requests
TEXT = {'.html', '.css', '.js'}
LIMIT = 25 * 1024 * 1024  # Cloudflare Pages: largest single file
KEEP_LOCAL = {'giftplumbing'}


def offload(slug, store, base, seen):
    site = ROOT / 'local' / slug
    if slug in KEEP_LOCAL or not (site / 'index.html').is_file():
        sys.exit(f'{slug}: not a preview that can be offloaded')
    media = [p for p in sorted(site.rglob('*')) if p.suffix.lower() in MEDIA and not re.match(r'(og|icon|favicon)\b', p.name)]
    big = [p.name for p in media if p.stat().st_size > LIMIT]
    if big:
        sys.exit(f'{slug}: over 25 MB, shrink first: {big}')
    urls = {}
    for p in media:
        data = p.read_bytes()
        key = hashlib.sha256(data).hexdigest()
        rel = f'{slug}/{p.relative_to(site).as_posix()}'
        if p.suffix.lower() in FILMS:
            rel = f'v/{rel}'                      # served in parts by functions/v/ on the previews branch
        if key not in seen:                       # the same file in two previews is stored once
            dest = store / rel
            if dest.exists() and dest.read_bytes() != data:   # changed file: new name, so no browser shows the old one
                rel = f'{rel[:-len(p.suffix)]}.{key[:8]}{p.suffix}'
                dest = store / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
            seen[key] = rel
        urls[p.resolve()] = f'{base}/{seen[key]}'

    exts = '|'.join(e[1:] for e in MEDIA)
    ref = re.compile(r'(?<![\w/.:-])((?:\.{1,2}/)*[\w-][\w./-]*\.(?:%s))(?![\w-])' % exts, re.I)
    count = 0
    for f in sorted(site.rglob('*')):
        if f.suffix not in TEXT:
            continue
        src = f.read_text(encoding='utf-8')

        def swap(m):
            nonlocal count
            for folder in (f.parent, site):       # scripts name files relative to the page
                url = urls.get((folder / m[1]).resolve())
                if url:
                    count += 1
                    return url
            return m[1]
        out = ref.sub(swap, src)
        # films and posters drawn into WebGL must be requested with CORS or the canvas refuses them
        if slug == 'lane-nine':
            out = out.replace('<video class="lf sf-film" muted', '<video class="lf sf-film" crossorigin="anonymous" muted')
            out = out.replace('const poster=new Image();poster.src', "const poster=new Image();poster.crossOrigin='anonymous';poster.src")
        if out != src:
            f.write_text(out, encoding='utf-8')
    freed = sum(p.stat().st_size for p in media)
    for p in media:
        p.unlink()
    print(f'{slug}: {len(media)} files, {freed / 1e6:.1f} MB moved, {count} links rewritten')


def main():
    a = argparse.ArgumentParser()
    a.add_argument('slugs', nargs='+')
    a.add_argument('--store', type=Path, default=ROOT.parent / 'previews')
    a.add_argument('--base', default='https://ds-previews-d76.pages.dev')
    o = a.parse_args()
    if not o.store.is_dir():
        sys.exit(f'{o.store} is missing: check out the previews branch there first')
    seen = {hashlib.sha256(p.read_bytes()).hexdigest(): p.relative_to(o.store).as_posix()
            for p in sorted(o.store.rglob('*')) if p.suffix.lower() in MEDIA}
    for s in o.slugs:
        offload(s, o.store, o.base.rstrip('/'), seen)


if __name__ == '__main__':
    main()
