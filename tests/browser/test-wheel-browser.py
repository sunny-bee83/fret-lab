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
            sizes = []
            for route in ("circle", "progressions", "circle"):
                page.locator(f'#practice a[href="#{route}"]').click()
                page.wait_for_selector(f'#practice a[href="#{route}"][aria-current="page"]')
                page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
                wheel = page.locator("#circle")
                sectors = wheel.locator('g[role="button"]')
                assert sectors.count() == 36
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
