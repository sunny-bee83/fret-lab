# TriadLoop architecture

TriadLoop is a static browser application. The browser handles practice state,
audio, rendering and saved exercises. The generated page loads the source
modules in the order defined in src/template.html. Shared declarations make
this order important.

## Build and output

Run `npm run build` to execute scripts/build.cjs. It embeds styles, scripts
and the wordmark into index.html and derives the service worker revision
from the HTML. Keep index.html, sw.js, the favicons and CNAME at the repository
root for the existing Pages setup. Only CNAME is maintained manually.

## Tests

- tests/unit groups checks by feature. Run one with `node --test tests/unit/wheel.test.cjs`.
  Use `createMusic()` from `tests/fixtures/music.cjs` for music logic. It loads complete scripts in browser order with fresh state per call. Older UI and playback tests still use snippets in `tests/fixtures/sources.cjs`.
- tests/integration checks clean builds, generated assets and the worker with
  a mock cache. Use `npm run test:integration`.
- tests/browser uses Playwright against the generated local page. These tests
  do not exercise a deployed service worker.

## Module boundaries

Files below are in `src/`. Source markers still assemble classic scripts into
one standalone page. The session, chart and transport share some mutable
bindings. Keep DOM rendering out of theory and scheduling out of view code.
Use `run()` and `invalidateScale()` to read or reset the scale cache. Use
`initPracticeTimer()`, `clearPracticeTimer()` and `syncPracticeWakeLock()`
for timer lifecycle changes. The fretboard observer starts once at boot.

## Source map

| File(s) | Purpose |
| --- | --- |
| `src/template.html` | HTML structure, controls and source assembly order |
| `core-init.js`, `selectors.js`, `initialize.js`, `routing.js` | Browser bootstrap, control lookup and route restoration |
| `patterns.js`, `theory.js`, `harmony.js`, `scales.js`, `palette.js` | Note generation, harmony, scale cache and pitch colors |
| `session.js`, `chart-state.js`, `preferences.js` | Session position, active chart and persisted settings |
| `player.js`, `audio.js`, `chart-playback.js`, `rhythm-playback.js`, `groove.js`, `motion.js` | Transport, synthesis, event scheduling and accompaniment |
| `practice-timer.js` | Timer, wake lock and chime. The timer owns its deadline and audio resources. |
| `rhythm.js`, `rhythm-editor.js`, `rhythm-display.js`, `notation.js` | Beat plans, editing, highlighting, rhythm settings and score rendering |
| `practice-view.js`, `scale-view.js`, `chart-view.js`, `chart-editor.js`, `controls.js` | Rendering and user input |
| `circle-loop.js`, `fretboard.js`, `display.js` | Circle selection, fingering and display preferences |
| `src/progression.js`, `src/loops.js`, `src/mode-picker.js`, `src/simple.js` | Progressions, loop selection and material controls |
| `src/mobile.js`, `src/settings-wiring.js` | Responsive settings and dialog wiring |
| `src/phrases.js`, `src/phrases.css` | Existing phrase library and UI (tab intentionally hidden in the current release) |
| `src/share.js`, `src/analytics.js`, `src/boot.js` | Exercise links, optional analytics implementation, startup |
| `src/base.css`, `src/fonts.css`, `src/theme.css`, `src/essential.css`, `src/mobile.css`, `src/display.css` | Original design, layout and font assets |
| `src/dark.css`, `src/dark-overrides.css` | Preserved dark theme rules; update these when changing relevant light-theme styles |
| `src/responsive.css`, `src/guide-voices.css`, `src/settings.css`, `src/settings-playback.css`, `src/metronome.css`, `src/ux-refinement.css`, `src/ux-polish.css` | Current release layout and UI refinements in their original cascade order |
| `src/sw.js`, `src/footer.json`, icon and wordmark files | Existing offline worker, configurable footer and branding |

The build keeps all CSS and main scripts embedded in one HTML file so local/offline HTML use continues to work. The current dark stylesheet is kept explicitly instead of regenerating it from light colors, to preserve the exact existing cascade. When adding a JS/CSS module, reference it once in `src/template.html` using the existing source-marker convention.

## Visual review

The visual PR job renders the base commit and the proposed page with the same
Chromium build. It covers three viewport sizes, two themes and four states
(circle, jazz seventh inversion, accompaniment and scales with TAB and sheet).
The build check separately verifies that index.html matches source.

For local checks install requirements-test.txt and Playwright Chromium, then
run `npm run build` and `VISUAL_BASE=origin/main npm run test:visual`.
Without VISUAL_BASE the script uses HEAD, useful for uncommitted changes.
A size change or 24 pixels differing by more than 12 in any RGB channel
triggers review. Download visual-review from the failed run and compare base,
current and pink-highlighted diff images. For intentional changes review the
images before merging. The next PR uses the newly merged design as its base.

## Keyboard and playback

The wheel and fretboard each expose one Tab stop. Arrow keys move focus.
Home and End move to the ends of the current ring or string. Enter or Space
selects a chord or plays the focused fret. Keep keyboard listeners on the
stable containers because their children are replaced during rendering.

The score index uses the first rendered child of the systems container as
its cache key. When changing timing data, replace the score as rhythmScore
does. Mutating timing attributes in place would leave the cached times stale.
