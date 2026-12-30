"""Browser layout regression for TAB. pip install playwright; playwright install webkit chromium.
Run: python3 tests/browser/test-tab-browser.py [--fault] [--browser webkit|chromium]
--fault deliberately removes TAB grid columns to model a single-column grid failure,
not a claim that a particular iOS version has this exact bug.
"""
import argparse
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--fault", action="store_true")
parser.add_argument("--browser", choices=["webkit", "chromium"], default="webkit")
parser.add_argument("--screenshots", type=Path)
args = parser.parse_args()
url = (Path(__file__).resolve().parents[2] / "index.html").resolve().as_uri()
geometry = """tab => {
 const box = node => {const r=node.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};
 const labels = [...tab.querySelectorAll('b')];
 const cells = [...tab.querySelectorAll('.cell')];
 const staff = [...tab.closest('.measureFrame').querySelectorAll('.staff .writtenSlot')];
 return {labels:labels.map(n=>({text:n.textContent,...box(n)})),
 cells:cells.map(n=>({time:+n.dataset.time,until:+n.dataset.until,note:n.textContent,...box(n)})),
 staff:staff.map(box),width:box(tab).w,x:box(tab).x};
}"""

with sync_playwright() as p:
    browser_type = getattr(p, args.browser)
    executable = os.environ.get("TRIADLOOP_BROWSER_EXECUTABLE")
    browser = browser_type.launch(**({"executable_path": executable} if executable else {}))
    cases = 0
    for device, viewport in [("iPhone SE", None), ("iPhone 13", None), ("iPhone 13", {"width":844,"height":390}), ("Desktop Safari" if args.browser=="webkit" else "Desktop Chrome", None)]:
        settings = dict(p.devices[device])
        settings.pop("default_browser_type", None)
        if viewport: settings["viewport"] = viewport
        page = browser.new_page(**settings)
        # Work offline against the built source, without analytics or other external calls.
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith("file:") else r.abort())
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        if args.fault:
            page.add_style_tag(content="#systems .tab {grid-template-columns:none!important}")
        for route in ("circle", "scales", "progressions"):
            page.evaluate("(route)=>location.hash=route", route)
            page.wait_for_function("(route)=>document.querySelector(route==='scales'?'#scaleLink':'#circleLink').getAttribute('aria-current')==='page' && document.body.classList.contains('training')===(route==='progressions')", arg=route)
            for instrument, strings in [("bass","GDAE"),("bass5","GDAEB"),("guitar","eBGDAE")]:
                # Set the actual display selector and use its normal change handler.
                page.locator("#visual").evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}", instrument)
                for label in ("TAB", "Sheet music"):
                    b = page.locator("#quickViews button").get_by_text(label, exact=True)
                    if b.get_attribute("aria-pressed") != "true": b.evaluate("(el)=>el.click()")
                for rhythm in (0, 4, 6, 8):
                    page.locator("#rhythm").evaluate("(el,i)=>{el.selectedIndex=i;el.dispatchEvent(new Event('change',{bubbles:true}))}", rhythm)
                    page.wait_for_function("document.querySelector('.tab')?.getBoundingClientRect().width>0")
                    assert page.locator('#systems .measureSet').count() == 1
                    assert page.get_by_role('heading', name='Tablature', exact=True).count() == 1
                    measures = page.locator('#systems .measureFrame').evaluate_all('els=>els.map(e=>e.dataset.measure)')
                    assert len(measures) == len(set(measures))
                    for tab in page.locator("#systems .tab").all():
                        d = tab.evaluate(geometry)
                        labels, cells, staff = d["labels"], d["cells"], d["staff"]
                        case = f"{device} {viewport or ''} {route} {instrument} rhythm={rhythm}"
                        assert ''.join(t["text"] for t in labels)==strings, case
                        assert len(cells)==len(labels)*len(staff), case
                        for i, label in enumerate(labels):
                            row = cells[i*len(staff):(i+1)*len(staff)]
                            assert all(abs(c["y"]-row[0]["y"])<1 for c in row), f"{case}: string split vertically"
                            assert all(abs(c["y"]+c["h"]/2-(label["y"]+label["h"]/2))<1 for c in row), f"{case}: label mismatch"
                            assert all(abs(c["x"]-s["x"])<1.5 and abs(c["w"]-s["w"])<1.5 for c,s in zip(row,staff)), f"{case}: staff alignment"
                            assert all(c["w"]>=32 for c in row), f"{case}: narrow note cell"
                            if i: assert row[0]["y"]>cells[(i-1)*len(staff)]["y"], f"{case}: strings out of order"
                            assert all(c["time"]<c["until"] for c in row)
                        # All written slots must retain the same start/end across strings.
                        assert all([(c["time"],c["until"]) for c in cells[i*len(staff):(i+1)*len(staff)]] == [(c["time"],c["until"]) for c in cells[:len(staff)]] for i in range(len(labels))), case
                        cases += 1
                    if args.screenshots and device=="iPhone 13" and viewport is None and route=="circle" and instrument=="bass" and rhythm==0:
                        args.screenshots.mkdir(parents=True,exist_ok=True)
                        page.locator(".tab").first.screenshot(path=str(args.screenshots / "tab.png"))
            # Drive the existing highlight routine without playing audio.
            page.evaluate("""() => {running=true;countdown=0;beat=0;pulse=0;bar=0;rhythmHighlight()}""")
            assert page.locator(".activeMeasure .tab .hit").count() == len(strings), f"{route}: playback highlight missing"
            page.evaluate("() => {running=false;beat=-1;pulse=-1;rhythmHighlight()}")
            assert page.locator(".tab .hit").count()==0
            assert not errors, errors
        page.close()
    browser.close()
    print(f"PASS: {cases} TAB measures, {args.browser}, fault={args.fault}")
