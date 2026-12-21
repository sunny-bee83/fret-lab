# Fret Lab · Essential edition

A static practice tool for four-string bass and six-string guitar. Standard tuning. Open index.html in your browser. No installation, account, database or paid API is needed.

## Start playing

Choose an instrument. Next time the main address opens your last section. Use the instrument name in the header to switch. The site remembers exercise choices, tempo and display settings per instrument in this browser.

- Scales & Modes opens in Explore. Compare shows related modes of a parent major key or parallel modes on one root. The comparison table covers the seven diatonic modes. When entering Compare from a pentatonic, blues or other scale, the app uses a related major or natural minor mode.
- Arpeggios uses the circle of fifths. Pick a chord and press Play. For a fixed-root comparison, select Four triad sounds as the chord quality. The plus sign means augmented.
- Harmony separates progressions and exercises. Try Jazz ii–V–I at 65 BPM. The major and minor ii–V–I presets default to one measure of roots (1 + 1 + 2 beats). Switch Timing to One bar per chord for exercises, guide tones and walking lines. Select a bar to start there. Why? explains the sound. Edit chords accepts one symbol per bar, up to 16. Examples include Dm7, G7, Cmaj7, Cm, Fdim, Caug, Bdim7 and Bm7b5. Apply chord changes before writing individual bars. Replacing a chart resets bar overrides.

Use Sound to change backing, direction, count-in and loop settings. Display opens note labels, tab and notation. Space starts or pauses playback and F toggles Focus. Timer is a separate countdown that pauses playback at zero. Switching browser tabs pauses audio. Synthesized playback can drift under heavy load.

## Saved lines

Guide → Transfer saved lines exports both instruments or imports saved lines from earlier JSON backups. Opening the new build in the same browser at the same site path copies valid Phase 3 or 4 saved lines and preferred tempos once. The older data stays in its previous storage key. Practice history and ratings are no longer displayed. Export your lines before moving hosts or clearing browser data.

## Development

Edit src/template.html, src/essential.js, src/harmony.js and the styles. Run node build.cjs followed by node test.cjs with Node 22 or newer. Publish index.html and sw.js together. The service worker supports offline reopening on standard GitHub Pages domains and localhost after the first successful visit. Guide also offers a standalone HTML download.

DM Sans and Poppins are embedded with their OFL licences in src/fonts.css.

## GitHub Pages

Unzip and upload the contents to the top level of your repository. Keep index.html and sw.js at the top level. Under Settings → Pages, choose Deploy from a branch, main, / (root) and Save. For an existing site, replace the previous files and src folder. Your old ZIP remains a separate backup.

## Footer

Edit `src/footer.json` to set the public name, build year and optional full HTTPS profile link in `coffeeUrl`. Leave it empty to hide the link. The link opens the support page in a new tab. No payment details are collected by Fret Lab.

Run `node build.cjs && node test.cjs` after changes and commit both the source and rebuilt index.html and sw.js.
