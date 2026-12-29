"""Makes web versions of the full-size images.

    python3 tools/images.py <folder of originals> [assets/img]

Every image is saved as WebP at several widths, up to 3840 px wide and never
larger than its original. Colour profiles are kept. GIFs are copied as they are.
Sizes are written to content/images.json, which tools/build.mjs reads.
"""
import json, os, shutil, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None
WIDTHS = (800, 1600, 2560, 3840)

def convert(job):
    src, out = job
    name, ext = os.path.splitext(os.path.basename(src))
    im = Image.open(src)
    if ext.lower() == '.gif':
        shutil.copy(src, f'{out}/{name}.gif')
        return name, {'w': im.width, 'h': im.height, 'files': {str(im.width): f'{name}.gif'}}
    icc = im.info.get('icc_profile')
    im = ImageOps.exif_transpose(im)
    im = im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')
    top = min(im.width, WIDTHS[-1])
    files = {}
    for w in [w for w in WIDTHS if w < top * .9] + [top]:
        f = f'{name}-{w}.webp'
        h = round(im.height * w / im.width)
        # Largest version gets the highest quality: it is the one the lightbox opens.
        (im if w == im.width else im.resize((w, h), Image.LANCZOS)).save(
            f'{out}/{f}', quality=92 if w == top else 88, method=4, icc_profile=icc)
        files[str(w)] = f
    return name, {'w': im.width, 'h': im.height, 'files': files}

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'assets/img'
    os.makedirs(out, exist_ok=True)
    jobs = [(os.path.join(src, f), out) for f in sorted(os.listdir(src)) if not f.startswith('.')]
    with ProcessPoolExecutor(min(4, os.cpu_count())) as pool:
        sizes = dict(pool.map(convert, jobs))
    path = 'content/images.json'
    known = json.load(open(path)) if os.path.exists(path) else {}
    json.dump({**known, **sizes}, open(path, 'w'), indent=1, sort_keys=True)
    print(len(sizes), 'images')
