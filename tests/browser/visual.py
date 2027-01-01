"""Compare the standalone page with the PR base in fresh Chromium contexts."""
import os
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'test-results' / 'visual'
SIZES = [(390, 844), (820, 1180), (1440, 960)]


def compare(before, after, diff):
    with Image.open(before) as a, Image.open(after) as b:
        size = max(a.width, b.width), max(a.height, b.height)
        left, right = (Image.new('RGB', size) for _ in range(2))
        left.paste(a)
        right.paste(b)
        channels = ImageChops.difference(left, right).split()
        mask = ImageChops.lighter(ImageChops.lighter(*channels[:2]), channels[2])
        mask = mask.point(lambda v: 255 if v > 12 else 0)
        changed = mask.histogram()[255]
        if a.size == b.size and changed < 24:
            return False
        result = right.convert('L').convert('RGB')
        result.paste((255, 0, 90), mask=mask)
        result.save(diff)
        print(f'{diff.stem}: {a.size} -> {b.size}, {changed} changed pixels')
        return True


def capture(browser, path, size, theme, scene, output):
    width, height = size
    ctx = browser.new_context(viewport=dict(width=width, height=height),
                              color_scheme=theme, reduced_motion='reduce',
                              service_workers='block', locale='en-US', timezone_id='UTC')
    try:
        page = ctx.new_page()
        page.set_default_timeout(8000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
        page.goto(path.as_uri() + ('#scales' if scene == 'scales' else '#circle'))
        expect(page.locator('html')).to_have_attribute('data-theme', theme)
        if scene in ('jazz', 'backing'):
            page.locator('#progression').select_option(label='Jazz ii–V–I')
            expect(page.locator('#changes button')).to_have_count(4)
            pattern = page.locator('#playPattern')
            if scene == 'backing':
                pattern.select_option(value='Chords only')
                expect(page.locator('#notes .tile')).to_have_count(0)
            else:
                pattern.select_option(value='Sevenths')
                page.locator('#inversions button').nth(1).click()
                page.locator('#rhythm').select_option(label='Eighth notes')
                expect(page.locator('#notes .tile')).to_have_count(4)
        if scene == 'scales':
            for label in ('TAB', 'Sheet music'):
                button = page.locator('#quickViews button').get_by_text(label, exact=True)
                if button.get_attribute('aria-pressed') != 'true':
                    button.evaluate('el=>el.click()')
            expect(page.locator('#systems .measureSet')).to_have_count(1)
            expect(page.locator('#systems .staff').first).to_be_visible()
            expect(page.locator('#systems .tab').first).to_be_visible()
        page.mouse.move(0, 0)
        page.evaluate('async()=>{await document.fonts.ready; window.scrollTo(0,0); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))}')
        # A native select can repaint its label after fonts and layout are ready.
        # Require identical consecutive frames independently on each side.
        previous = None
        for _ in range(6):
            frame = page.screenshot(full_page=True, animations='disabled', caret='hide')
            if frame == previous:
                output.write_bytes(frame)
                break
            previous = frame
            page.evaluate('() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))')
        else:
            output.write_bytes(previous)
            raise RuntimeError(f'Unstable screenshot after 6 captures: {output.name}')
        if errors:
            raise RuntimeError(errors)
    finally:
        ctx.close()


def main():
    ref = os.environ.get('VISUAL_BASE') or 'HEAD'
    OUT.mkdir(parents=True, exist_ok=True)
    failures = []
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as p:
        base = Path(folder) / 'index.html'
        reference = subprocess.check_output(['git', 'show', f'{ref}:index.html'], cwd=ROOT)
        # PR #11 predates the Lessons link. Render that one expected addition
        # on the reference side only. All subsequent bases compare unchanged.
        if ref == '1fbb8c1adb790d5974ae7632a88a225cb72b06f4':
            contact = b'<a href="mailto:support@triadloop.com">'
            anchor = reference.index(contact, reference.index(b'<footer id="credit">'))
            reference = reference[:anchor] + b'<a href="/lessons/">Lessons</a>' + reference[anchor:]
        base.write_bytes(reference)
        browser = p.chromium.launch()
        for size in SIZES:
            for theme in ('light', 'dark'):
                for scene in ('circle', 'jazz', 'backing', 'scales'):
                    name = f'{size[0]}-{theme}-{scene}'
                    before, after, diff = [OUT / f'{name}-{suffix}.png' for suffix in ('base','current','diff')]
                    diff.unlink(missing_ok=True)
                    for file, output in [(base, before), (ROOT / 'index.html', after)]:
                        capture(browser, file, size, theme, scene, output)
                    if compare(before, after, diff):
                        failures.append(name)
        browser.close()
    if failures:
        raise SystemExit('Review visual changes: ' + ', '.join(failures))
    print('All 24 visual comparisons passed.')


if __name__ == '__main__':
    main()
