"""Test mixed custom rhythms in the real app (Chromium / mobile emulation).
Run after npm run build. Optional env TRIADLOOP_BROWSER_EXECUTABLE.
"""
import os, math
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

ROOT=Path(__file__).resolve().parents[2]
URL=(ROOT/'index.html').resolve().as_uri()
BARS=[[[1,0,1,1],[1,1,1],[1,0],[1]],[[0,1],[1,0,1,0],[0,0,0],[1]]]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('TRIADLOOP_BROWSER_EXECUTABLE'),args=['--no-sandbox'])
    for mobile in [False,True]:
        context=browser.new_context(**({**{k:v for k,v in p.devices['iPhone 13'].items() if k!='default_browser_type'}} if mobile else {'viewport':{'width':1440,'height':1000}}))
        page=context.new_page()
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file:') else r.abort())
        page.goto(URL+'#circle')
        assert page.locator('#rhythm').is_visible(), 'Rhythm selector must be visible on the main practice screen'
        if mobile:page.locator('#configure').click()
        assert page.locator('#rhythm').is_visible()
        page.locator('#rhythm').select_option(value='Custom')
        assert page.locator('#pulseEditor').is_visible()
        assert page.locator('.rhythmBeat').count()==4
        # Independently change the four beat subdivisions; toggle individual rests.
        def edit_bar(i,patterns):
            for j,pattern in enumerate(patterns):
                beat=page.locator('.rhythmBar').nth(i).locator('.rhythmBeat').nth(j)
                beat.locator('select').select_option(str(len(pattern)))
                for k,on in enumerate(pattern):
                    cell=beat.locator('.rhythmCell button').nth(k)
                    if (cell.get_attribute('aria-pressed')=='true') != bool(on):cell.click()
                    assert (cell.get_attribute('aria-pressed')=='true') == bool(on)
        edit_bar(0,BARS[0]);page.locator('#addRhythmBar').click();edit_bar(1,BARS[1])
        assert page.evaluate('rhythmDraft')==BARS
        assert page.locator('.rhythmBar').count()==2
        # Duplicate, remove, and preserve a completely silent beat.
        page.get_by_role('button',name='Duplicate bar 1').click()
        assert page.evaluate('rhythmDraft[1]')==BARS[0]
        page.get_by_role('button',name='Remove bar 2').click()
        assert page.evaluate('rhythmDraft')==BARS
        # Cells must fit in their container and have tappable height.
        assert page.locator('.rhythmCell button').evaluate_all("(els)=>els.every(el=>el.getBoundingClientRect().height>=43)")
        assert page.evaluate("document.querySelector('#pulseGrid').scrollWidth<=document.querySelector('#pulseGrid').clientWidth+1")
        page.locator('#applyRhythm').click()
        assert page.locator('#pulseEditor').is_hidden()
        assert page.evaluate('customBars')==BARS
        assert page.locator('#rhythm option:checked').inner_text()=='Custom · 2 bars'
        assert page.evaluate('practiceBars()')==2
        # Enable both forms of score; notes and rests align regardless of instrument.
        if mobile:
            page.locator('#setupSheet [data-close]').click()
            expect(page.locator('main .panel #practiceToolbar')).to_be_visible()
        for instrument,strings in [('bass','GDAE'),('bass5','GDAEB'),('guitar','eBGDAE')]:
            page.locator('#visual').evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}))}",instrument)
            for label in ('TAB','Sheet music'):
                b=page.locator('#quickViews button').get_by_text(label,exact=True)
                if b.get_attribute('aria-pressed')!='true':b.evaluate('(el)=>el.click()')
            frames=page.locator('#systems .measureFrame')
            assert frames.count()==2
            for idx,frame in enumerate(frames.all()):
                slots=frame.locator('.staff .writtenSlot')
                assert slots.count()==sum(len(beat) for beat in BARS[idx])
                assert abs(float(slots.last.get_attribute('data-until'))-16)<1e-8
                assert frame.locator('.tupletMark').count()==1
                # MIDI played and written share the exact same slot boundaries.
                for row in frame.locator('.tabString').all():
                    cells=row.locator('.cell')
                    assert cells.count()==slots.count()
                    for a,b in zip(cells.all(),slots.all()):
                        assert a.get_attribute('data-time')==b.get_attribute('data-time')
                        assert a.get_attribute('data-until')==b.get_attribute('data-until')
                        ar,br=a.bounding_box(),b.bounding_box()
                        assert abs(ar['x']-br['x'])<1.6 and abs(ar['width']-br['width'])<1.6
                assert ''.join(frame.locator('.tabString b').all_text_contents())==strings
        # Open the applied rhythm, cancel a modification, ensure state remains unchanged.
        if mobile:page.locator('#configure').click()
        page.locator('#editPulse').click()
        page.locator('.rhythmCell button').first.click()
        page.locator('#cancelRhythm').click()
        assert page.evaluate('customBars')==BARS
        if mobile:
            page.locator('#setupSheet [data-close]').click()
            expect(page.locator('main .panel #practiceToolbar')).to_be_visible()
        # Play at high tempo, inspect note/measure highlights and real audio scheduler.
        page.locator('#bpm').evaluate("(el)=>{el.value=180;el.dispatchEvent(new Event('change',{bubbles:true}))}")
        page.locator('#count').evaluate('(el)=>el.checked=false')
        page.locator('#play').click()
        page.wait_for_function('running && beat>=0')
        page.wait_for_function('bar===1',timeout=6500)
        assert page.locator('.activeMeasure').get_attribute('data-measure')=='1'
        page.locator('#play').click()
        assert not page.evaluate('running')
        # Shareable link round-trip: redirect the query to this local preview (live site unchanged).
        snapshot=page.evaluate('captureSharedExercise()')
        assert snapshot['rhythmBars']==BARS
        query=page.evaluate('encodeSharedExercise(captureSharedExercise()).toString()')
        fresh=context.new_page();fresh.on('pageerror',lambda e:errors.append(str(e)))
        fresh.goto(URL+'?'+query+'#circle')
        assert fresh.evaluate('customBars')==BARS
        assert fresh.locator('#rhythm option:checked').inner_text()=='Custom · 2 bars'
        assert not fresh.evaluate('running')
        fresh.close()
        # Save/restore local preferences, then confirm the other pages retain their own rhythms.
        page.reload()
        assert page.evaluate('customBars')==BARS
        page.evaluate("location.hash='scales'")
        page.wait_for_function('scales')
        assert page.evaluate('rhythmIndex()')!=10
        if mobile:page.locator('#configure').click()
        page.locator('#rhythm').select_option(value='Custom')
        edit_bar(0,[[1,1,1],[0,0],[1,0,1,0],[1]])
        page.locator('#applyRhythm').click()
        assert page.evaluate('mixedRhythm()')
        assert not errors,errors
        context.close()
    browser.close()
print('PASS: contextual custom rhythm, mixed subdivisions, add/duplicate/remove, cancel, playback, three instruments, score/TAB, sharing, persistence, desktop/mobile')
