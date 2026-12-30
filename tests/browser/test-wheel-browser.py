"""Exercise the rendered wheel, including return navigation in both themes."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[2] / "index.html").as_uri()
with sync_playwright() as runtime:
    for engine in (runtime.chromium, runtime.webkit):
        browser = engine.launch()
        for theme in ("light", "dark"):
            page = browser.new_page(viewport={"width": 1440, "height": 1050},
                                    color_scheme=theme)
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.goto(URL + "#circle")
            page.evaluate("document.fonts.ready.then(()=>true)")
            assert page.evaluate("document.documentElement.dataset.theme") == theme
            assert not page.locator("#circle").evaluate("svg => svg === document.activeElement")
            sizes = []
            for route in ("circle", "progressions", "circle"):
                menu = page.locator('#progression')
                assert menu.is_visible()
                menu.select_option(label='Jazz ii–V–I' if route == 'progressions' else 'Circle of fifths')
                page.wait_for_selector('#circleLink[aria-current="page"]')
                assert page.locator('#coach').is_visible() == (route == 'progressions')
                page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
                wheel = page.locator("#circle")
                sectors = wheel.locator('g[role="button"]')
                assert sectors.count() == 36
                entry = wheel.locator('g[tabindex="0"]')
                assert entry.count() == 1
                entry.focus()
                # Keyboard focus can differ from the selected chord after a redraw.
                def position(locator):
                    return locator.evaluate("g => [Number(g.dataset.row), Number(g.dataset.i)]")

                selected = wheel.locator('g[aria-pressed="true"]')
                focused = wheel.locator('g:focus')
                chord = position(selected)
                start = position(entry)
                row, column = start
                assert position(focused) == start
                for key, expected in (("ArrowRight", [row, (column + 1) % 12]),
                                      ("ArrowLeft", start)):
                    page.keyboard.press(key)
                    context = (engine.name, theme, route, key)
                    assert position(focused) == expected, context
                    assert position(entry) == expected, context
                    after = position(selected)
                    assert after == chord, (context, chord, after)
                fret = page.locator('#neck button[tabindex="0"]')
                if fret.is_visible():
                    fret.focus()
                    page.keyboard.press("End")
                    assert fret.get_attribute("data-fret") == page.locator("#neck").get_attribute("data-last-fret")
                    page.keyboard.press("Home")
                    assert fret.get_attribute("data-fret") == "0"
                    menu.focus()
                assert wheel.locator('g[aria-pressed="true"]').count() == 1
                colors = sectors.evaluate_all("""nodes => nodes.map(n => {
                    const rim = n.querySelector('path:nth-child(2)')
                    return rim && getComputedStyle(rim).stroke
                })""")
                assert all(colors) and len(set(colors)) >= 7
                rect = wheel.bounding_box()
                assert rect and abs(rect["height"] - rect["width"]) < 1
                sizes.append(rect["width"])
                if route == "progressions":
                    inactive = wheel.locator('g[data-order]:not([data-order=""])[aria-pressed="false"]')
                    fills = inactive.evaluate_all("els=>els.map(e=>getComputedStyle(e.firstElementChild).fill)")
                    assert len(set(fills)) >= 2, fills
                    assert page.locator('#playPattern').input_value() == 'Triad'
                    page.locator('#inversions button').nth(1).click()
                    page.locator('#rhythm').select_option(label="Eighth notes")
                    menu.select_option(label="Turnaround")
                    assert page.locator('#inversions button').nth(1).get_attribute('aria-pressed') == 'true'
                    assert page.locator('#rhythm option:checked').inner_text() == 'Eighth notes'
                    assert page.locator('#notes .tile').count() == 4
                    menu.select_option(label="Jazz ii–V–I")
                    page.locator("#timing").select_option(index=1, force=True)
                    pattern = page.locator("#playPattern")
                    pattern.select_option(value="Chords only", force=True)
                    assert page.locator("#notes .tile").count() == 0
                    assert page.locator("#notes").is_hidden()
                    assert page.locator("#beats span").count() == 4
                    pattern.select_option(value="Roots", force=True)
                    assert page.locator("#notes .tile").count() > 0
                else:
                    wheel.locator('g[aria-label="G"]').press("Enter")
                    assert wheel.locator('g[aria-label="G"]').get_attribute("aria-pressed") == "true"
                    wheel.locator('g[aria-label="C"]').press("Enter")
            assert max(sizes) - min(sizes) < 1, sizes
            assert not errors, errors
            page.close()
        browser.close()
