# Fret Lab · Essential edition

A static practice tool for four-string bass and six-string guitar. Standard tuning. Open index.html in your browser. No installation, account, database or paid API is needed.

## Start playing

Choose an instrument. Next time the main address opens your last section. Use the instrument name in the header to switch. The site remembers exercise choices, tempo and display settings per instrument in this browser.

- Scales & Modes opens in Explore. Compare shows related modes of a parent major key or parallel modes on one root. The comparison table covers the seven diatonic modes. When entering Compare from a pentatonic, blues or other scale, the app uses a related major or natural minor mode.
- Chords & Progressions opens with the circle of fifths. Pick a chord and press Play. For a fixed-root comparison, select Four triad sounds as the chord quality. The plus sign means augmented.
- Use Progression to select a chart. Try Jazz ii–V–I at 65 BPM. Every progression starts with the same four beats per chord, multiplied by Bars per shape. Rhythm changes the notes within each bar. Select a bar to start there. Why? explains the sound. Edit chords accepts one symbol per bar, up to 16. Examples include Dm7, G7, Cmaj7, Cm, Fdim, Caug, Bdim7 and Bm7b5. Apply chord changes before writing individual bars. Replacing a chart resets bar overrides.

Use Sound to change backing, direction, count-in and loop settings. Display opens note labels, tab and notation. Space starts or pauses playback and F toggles Focus. Timer is a separate countdown that pauses playback at zero. Switching browser tabs pauses audio. Synthesized playback can drift under heavy load.

## Saved lines

Guide → Transfer saved lines exports both instruments or imports saved lines from earlier JSON backups. Opening the new build in the same browser at the same site path copies valid Phase 3 or 4 saved lines and preferred tempos once. The older data stays in its previous storage key. Practice history and ratings are no longer displayed. Export your lines before moving hosts or clearing browser data.

## Development

Edit src/progression.js, src/template.html, src/essential.js, src/harmony.js and the styles. Run node build.cjs followed by node test.cjs with Node 22 or newer. Publish index.html and sw.js together. The service worker supports offline reopening on standard GitHub Pages domains and localhost after the first successful visit. Guide also offers a standalone HTML download.

DM Sans and Poppins are embedded with their OFL licences in src/fonts.css.

## GitHub Pages

Unzip and upload the contents to the top level of your repository. Keep index.html and sw.js at the top level. Under Settings → Pages, choose Deploy from a branch, main, / (root) and Save. For an existing site, replace the previous files and src folder. Your old ZIP remains a separate backup.

## Footer

Edit `src/footer.json` to set the public name, build year and optional full HTTPS profile link in `coffeeUrl`. Leave it empty to hide the link. The link opens the support page in a new tab. No payment details are collected by Fret Lab.

Run `node build.cjs && node test.cjs` after changes and commit both the source and rebuilt index.html and sw.js.

## Phase 6 preview · Walk through a ii–V–I

In Chords & Progressions choose Jazz ii–V–I or Minor ii–V–i. Set Timing to 2 beats each · walk. The ii–V–I loop has four slots in 4/4. The tonic starts again in the fourth slot. Choose four beats per slot (default), two for walking, or one for a single bar of roots.

Start at 65 BPM in C. Play Roots, then Root + fifth, then Chord tones. Switch to From below. Tap F♯ to hear it lead into G. Try From above and listen for A♭ moving to the same G. Mute the demonstration and choose your own approach on beat 2. Keep the pulse going over the repeat.

Walking patterns are fixed examples for these two presets. The app remembers the timing and pattern per instrument. Editing and saving custom lines uses full bars.

## Circle loops and rhythm

In Circle of fifths choose ascending or descending, press Loop, then tap the first and last chords. You can also drag between them after pressing Loop. Both ends are included. Tap the same chord twice to repeat just one. Reverse direction to play the same section backwards. Clear restores the whole circle. In Four triad sounds the player cycles through all four qualities before advancing through the selected arc.

Rhythm is saved separately for each instrument and practice view. As written keeps the original timing. The other choices repeat a one-bar pattern in 4/4. Exercise notes advance on attacks. The piano keeps its chord changes, except in Chords only where the rhythm plays on the piano. Swing eighths are written straight and played long-short (2:1). Bossa nova uses the syncopated rhythm with quieter offbeats.

Open Edit rhythm and toggle steps. Hold to next sustains until the next attack or the bar line. Turn it off for a short note per active cell. Switching a custom grid to eighths moves odd sixteenth steps to the preceding eighth. Scales continue across bars and rest after their last note. In the short ii–V–I and two-bar walk the chord changes determine which notes are available. For other exercises choose whether to restart each bar or continue through the pattern. Tab and notation show the current bar when a rhythm is selected. Reset returns to As written.

## Fret Lab logo

Keep favicon.ico, favicon.svg and favicon.png beside index.html. Run `node build.cjs` to copy them from src and refresh the offline cache version. The standalone HTML download embeds its icons.


## Chords & Progressions

Choose a chart above the circle. Tap any root on a ring to transpose, or tap a timeline cell to cue that chord. Numbered dots show the order. On charts longer than five chords the gold path follows just the current transition. Repeated visits to one chord share a position. The complete sequence stays in the timeline.

Choose Loop above a full-bar timeline and tap two endpoints. Choose Clear to restore the whole chart. Choose the full-bar timing to unlock all exercises. Compact timing is optional and never changes automatically when selecting an exercise. The Autumn Leaves exercise covers the opening eight bars in the relative major key. Older harmony URLs still open the combined view.
