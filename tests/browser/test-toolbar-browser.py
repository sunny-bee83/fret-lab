"""Regression test for stable responsive toolbar geometry.
Run: npm run build && python3 tests/browser/test-toolbar-browser.py
Optionally set TRIADLOOP_BROWSER_EXECUTABLE to a Chromium executable.
"""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

URL = (Path(__file__).resolve().parents[2] / 'index.html').resolve().as_uri()
FIELDS = ('#quality', '#playPattern', '#rhythm', '#listenRhythm', '#editPulse')

def snapshot(page, selectors=FIELDS):
    return page.evaluate("""selectors => {
        const toolbar = document.querySelector('#practiceToolbar').getBoundingClientRect();
        return {width:toolbar.width,height:toolbar.height,controls:selectors.map(selector=>{
            const r=document.querySelector(selector).getBoundingClientRect();
            return [r.x-toolbar.x,r.y-toolbar.y,r.width,r.height];
        })};
    }""", list(selectors))

def assert_stable(before, after):
    assert abs(before['width']-after['width'])<1, (before,after)
    assert abs(before['height']-after['height'])<1, (before,after)
    for expected, actual in zip(before['controls'],after['controls']):
        assert all(abs(x-y)<1 for x,y in zip(expected,actual)), (expected, actual)

def check_geometry(page):
    before=snapshot(page)
    width=before['width']
    chord,pattern,rhythm,preview,edit=before['controls']
    assert all(rect[2]>0 and rect[3]>=43 for rect in before['controls']), before
    assert all(rect[0]>=-1 and rect[0]+rect[2]<=width+1 for rect in before['controls']), before
    if width>=550:
        assert abs(chord[1]-pattern[1])<1 and abs(pattern[1]-rhythm[1])<1,before
    elif width>=280:
        assert abs(chord[1]-pattern[1])<1 and rhythm[1]>pattern[1]+40,before
    else:
        assert pattern[1]>chord[1]+40 and rhythm[1]>pattern[1]+40,before
    # Preview always remains vertically aligned with its rhythm selector.
    assert abs(rhythm[1]-preview[1])<1 and abs(preview[1]-edit[1])<1,before
    return before

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('TRIADLOOP_BROWSER_EXECUTABLE'),args=['--no-sandbox'])
    for width in (320,390,768,1024,1440):
        context=browser.new_context(viewport={'width':width,'height':900})
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
        page.goto(URL+'#circle')
        assert page.locator('#practiceToolbar').is_visible()
        page.locator('#quality').select_option(value='Major')
        page.locator('#playPattern').select_option(value='Triad')
        before=check_geometry(page)
        for theme in ('light','dark'):
            page.evaluate("(theme)=>document.documentElement.dataset.theme=theme",theme)
            assert page.locator('#practiceToolbar').evaluate("(el)=>getComputedStyle(el).borderTopWidth")=='1px'
            assert page.locator('#quality').evaluate("(el)=>getComputedStyle(el).borderTopWidth")=='0px'
            assert_stable(before,check_geometry(page))
        for sel,button_width in (('#chordArrows button',44),('#inversions button',48)):
            assert page.locator(sel).evaluate_all("(els,w)=>els.every(el=>Math.abs(el.getBoundingClientRect().width-w)<1&&el.getBoundingClientRect().height>=43)",button_width)
        # Switch to the long label that previously moved other controls.
        page.locator('#quality').select_option(value='maj7')
        page.locator('#playPattern').select_option(value='Sevenths')
        assert page.locator('#playPattern option:checked').inner_text()=='7th arpeggio'
        assert_stable(before,check_geometry(page))
        for quality in ('Diminished','Augmented','Four triad sounds','maj7'):
            page.locator('#quality').select_option(value=quality)
            assert_stable(before,check_geometry(page))
        page.locator('#rhythm').select_option(value='Eighth notes')
        assert_stable(before,check_geometry(page))
        page.locator('#rhythm').select_option(value='Custom')
        assert page.locator('#pulseEditor').is_visible()
        assert page.locator('#editPulse').is_visible()
        assert_stable(before,check_geometry(page))
        page.locator('#addRhythmBar').click()
        page.locator('#applyRhythm').click()
        assert page.locator('#rhythm option:checked').inner_text()=='Custom · 2 bars'
        assert_stable(before,check_geometry(page))
        page.locator('#rhythm').select_option(index=3)
        assert page.locator('#editPulse').is_visible()
        assert page.locator('#editPulse').get_attribute('aria-label')=='Customize rhythm'
        page.locator('#editPulse').click()
        assert page.locator('#pulseEditor').is_visible()
        assert_stable(before,check_geometry(page))
        page.locator('#cancelRhythm').click()
        assert page.locator('#rhythm option:checked').inner_text()=='Quarter notes'
        assert_stable(before,check_geometry(page))
        assert_stable(before,check_geometry(page))
        # Mobile contextual dialog reuses the exact same controls.
        if width<=760:
            page.locator('#configure').click()
            assert page.locator('#setupItems #practiceToolbar').is_visible()
            dialog_grid=check_geometry(page)
            page.locator('#quality').select_option(value='Major')
            page.locator('#playPattern').select_option(value='Triad')
            assert_stable(dialog_grid,check_geometry(page))
            page.locator('#setupSheet [data-close]').click()
            # The native close event restores the controls after the click returns.
            expect(page.locator('#setupSheet')).not_to_be_visible()
            expect(page.locator('main .panel #practiceToolbar')).to_be_visible()
            expect(page.locator('#practiceToolbar')).to_have_count(1)
        assert not errors,errors
        print('Stable grid checked at viewport',width)
        context.close()
    browser.close()
