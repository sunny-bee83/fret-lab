# TriadLoop · 10.2 · Three-dot logo and custom mode loops

A static music practice tool for scales, modes, arpeggios and chord progressions. Open index.html in your browser. No installation, account, database or paid API is needed.

## Start playing

Open the site and press Play. A new browser starts in Scales & Modes with C major and a bass fretboard. Returning players open the last section. The View menu sets the layout and playing range. Sound → Demo sound independently chooses a synthesized bass, guitar or piano voice for playback, tapped notes and rhythm previews. Changing the voice leaves pitches and tempo unchanged. The backing piano has a separate volume.

- Bass fretboard uses standard E–A–D–G tuning and bass clef. Guitar uses standard E–A–D–G–B–E tuning and treble clef. Both use conventional octave-transposing notation. Display lets you toggle TAB and staff.
- Notation only uses concert-pitch treble clef. It hides fretboard and TAB controls and plays the written pitches. It does not transpose for B-flat or E-flat instruments.
- Earlier links such as #bass/scales and #guitar/circle still work. Settings are shared between views. On the same site path, the first visit takes settings from the last active legacy instrument and makes both sets of saved lines available together.

- In Scales & Modes, choose Relative modes, a parent major key and press Play. Loop all 7 is the default. In C, the loop goes C Ionian, D Dorian, E Phrygian, F Lydian, G Mixolydian, A Aeolian, B Locrian, then back to C Ionian. Choosing a new parent key starts at Ionian. Tap any mode row to start there.
- Open Loop and choose Repeat followed by the mode name to stay on one scale. Parallel modes keeps the same root and goes from Lydian to Locrian in order of brightness. Single scale includes pentatonic and blues scales. Loop also offers key changes by fifths when all modes or a single scale are active. The previous and next arrows step through modes in either group.
- The default for new users is Relative modes. Returning players can switch from Single scale using the buttons above the player. In Sound, choose Chord first or Root drone to hear the tonal centre.
- Chords & Progressions opens with the circle of fifths. Pick a chord and press Play. For a fixed-root comparison, select Four triad sounds as the chord quality. The plus sign means augmented.
- Use Progression to select a chart. Try Jazz ii–V–I at 65 BPM. The default timing is four beats per chord, multiplied by Bars per shape. Rhythm changes the notes within each bar. Select a bar to start there. Why? explains the sound. Edit chords accepts one symbol per bar, up to 16. Examples include Dm7, G7, Cmaj7, Cm, Fdim, Caug, Bdim7 and Bm7b5. Apply chord changes before writing individual bars. Replacing a chart resets bar overrides.

Use Sound to change backing, count-in and timer settings. Use the arrow buttons for scale direction. Display opens note labels, tab and notation. Space starts or pauses playback and F toggles Focus. Timer is a separate countdown that pauses playback at zero. Switching browser tabs pauses audio. Synthesized playback can drift under heavy load.

## Timing and cues

I–IV–V plays four slots, I–IV–V–V. In C the default loop is C, F, G, G, with four beats in each bar. The fourth chord has its own attack.

For a one-bar jazz ii–V–I, choose 1 beat each · roots and As written. In C, the four attacks are Dm7, G7, Cmaj7, Cmaj7. The last chord sounds again on beat four. A rhythm preset can change the bass attacks.

The gold square marks beat one. A dashed outline previews the next note or chord. Repeated chords use a circular arrow. The system reduced-motion preference keeps the indicators and removes moving transitions.

Choose Preview beside Rhythm to pause and hear a one-bar sample on a single pitch with the beat. As written previews a straight pulse. Close to keep your settings or choose Use rhythm to apply. Press Play to resume.

## Saved lines

Guide → Transfer saved lines exports both instruments or imports saved lines from earlier JSON backups. Opening the new build in the same browser at the same site path copies valid Phase 3 or 4 saved lines and preferred tempos once. The older data stays in its previous storage key. Practice history and ratings are no longer displayed. Export your lines before moving hosts or clearing browser data.

## Development

Edit src/progression.js, src/template.html, src/essential.js, src/harmony.js and the styles. Run node build.cjs followed by node test.cjs with Node 22 or newer. Publish index.html and sw.js together. The service worker supports offline reopening on standard GitHub Pages domains and localhost after the first successful visit. Guide also offers a standalone HTML download.

DM Sans and Poppins are embedded with their OFL licences in src/fonts.css.

## GitHub Pages

Unzip and upload the contents to the top level of your repository. Keep index.html and sw.js at the top level. Under Settings → Pages, choose Deploy from a branch, main, / (root) and Save. For an existing site, replace the previous files and src folder. Your old ZIP remains a separate backup.

## Footer

Edit `src/footer.json` to set the public name, build year and optional full HTTPS profile link in `coffeeUrl`. Leave it empty to hide the link. The link opens the support page in a new tab. No payment details are collected by TriadLoop.

Run `node build.cjs && node test.cjs` after changes and commit both the source and rebuilt index.html and sw.js.

## Phase 6 preview · Walk through a ii–V–I

In Chords & Progressions choose Jazz ii–V–I or Minor ii–V–i. Set Timing to 2 beats each · walk. The ii–V–I loop has four slots in 4/4. The tonic starts again in the fourth slot. Choose four beats per slot (default), two for walking, or one for a single bar of roots.

Start at 65 BPM in C. Play Roots, then Root + fifth, then Chord tones. Switch to From below. Tap F♯ to hear it lead into G. Try From above and listen for A♭ moving to the same G. Mute the demonstration and choose your own approach on beat 2. Keep the pulse going over the repeat.

Walking patterns are fixed examples for these two presets. The app remembers the timing and pattern across views. Editing and saving custom lines uses full bars.

## Loop controls and rhythm

Choose Loop next to Play or press L. In Relative modes and Parallel modes, choose any modes in the order you want. Try D Dorian, G Mixolydian, C Ionian for a ii–V–I in C. The numbered badges and preview show the playback order. Tap again to remove an item. Clear empties the draft. Natural order sorts by scale degree from Ionian to Locrian. Uncheck it to restore your tap order. Apply loop starts at the first selected mode. If paused, press Play. Escape discards edits.

You can also choose Pick modes or Edit loop directly above the comparison table. Relative and parallel loops are remembered separately on this device. Changing key transposes the selection. Outside editing, tapping a mode in the loop starts there. Tapping a mode outside it returns to all modes.

For circle keys and full-bar progressions, choose two endpoints for an inclusive range. Tap the same item twice to repeat just one.

Loop all restores the complete sequence. Play once plays from the current item through the end and stops. On a circle it makes one trip back to the starting position. The compact jazz exercises keep their full 4/4 timing and support Play once or Loop all. Use four beats per chord for individual chord selections.

For circle practice, choose ascending or descending, then open Loop. Pick two endpoints in the list, or choose Select on the circle to tap or drag on the diagram. Reverse direction to play the same section backwards. In Four triad sounds the player cycles through all four qualities before advancing through the selected arc.

Rhythm is saved separately for each practice section. As written keeps the original timing. The other choices repeat a one-bar pattern in 4/4. Exercise notes advance on attacks. The piano keeps its chord changes, except in Chords only where the rhythm plays on the piano. Swing eighths are written straight and played long-short (2:1). Bossa nova uses the syncopated rhythm with quieter offbeats.

Open Rhythm tools and toggle steps. Hold to next sustains until the next attack or the bar line. Turn it off for a short note per active cell. Switching a custom grid to eighths moves odd sixteenth steps to the preceding eighth. Scales continue across bars and rest after their last note. In the short ii–V–I and two-bar walk the chord changes determine which notes are available. For other exercises choose whether to restart each bar or continue through the pattern. Tab and notation show the current bar when a rhythm is selected. Reset returns to As written.

## TriadLoop logo

The header uses src/wordmark.png. The browser mark uses src/triadloop.svg and the PNG and ICO versions. Keep favicon.ico, favicon.svg and favicon.png beside index.html. Run `node build.cjs` to copy them from src and refresh the offline cache version. The standalone HTML download embeds its icons.


## Chords & Progressions

Choose a chart above the circle. Tap any root on a ring to transpose, or tap a timeline cell to cue that chord. Numbered dots show the order. On charts longer than five chords the gold path follows just the current transition. Repeated visits to one chord share a position. The complete sequence stays in the timeline.

Choose Loop beside Play and tap two endpoints in the list. Choose Loop all to restore the whole chart. Choose the full-bar timing to unlock all exercises. Compact timing is optional and never changes automatically when selecting an exercise. The Autumn Leaves exercise covers the opening eight bars in the relative major key. Older harmony URLs still open the combined view.
