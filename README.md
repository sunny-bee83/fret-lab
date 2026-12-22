# TriadLoop

[Open TriadLoop](https://www.triadloop.com) · [Scales & Modes](https://www.triadloop.com/#scales) · [Chords & Progressions](https://www.triadloop.com/#circle)

TriadLoop is a browser-based practice tool for musicians. Pick a key, loop a musical phrase and play along at your own tempo. Follow the notes on a bass or guitar fretboard, read tablature or use standard notation.

You can hear the same exercise in different ways. For example, follow a bass fingering while a piano plays the notes, then mute the demonstration and play the line yourself. No account or installation is required.

## Start playing

1. Choose **Scales & Modes** to explore a scale or **Chords & Progressions** to practise chord changes.
2. Pick a **View** and an **Exercise**. Try **Full scale** for scales or **Triad up** for chords.
3. Set a comfortable tempo in beats per minute (BPM). Press **Play** and follow the highlighted notes.
4. Open **Loop** beside Play to choose what repeats. Switch off the **demo** when you're ready to take over.

**On a phone**, tap the exercise summary below the tabs to change the scale settings, exercise, rhythm, view or sound. Tap **Modes** or **Circle** to open or close the reference. Use **Display** for fretboard and notation options. Tap the BPM number to edit the tempo.

## Three exercises to try

### Hear the modes of C major

In **Scales & Modes**, choose **Relative modes** and set **Parent key** to **C major**. Choose **Full scale** and **Loop all**. Each mode uses the same seven notes, starting on a different one.

| Mode | Starting note | Seventh chord |
| --- | --- | --- |
| Ionian | C | Cmaj7 |
| Dorian | D | Dm7 |
| Phrygian | E | Em7 |
| Lydian | F | Fmaj7 |
| Mixolydian | G | G7 |
| Aeolian | A | Am7 |
| Locrian | B | Bm7♭5 |

To hear what changes when the starting note stays the same, switch to **Parallel modes**. Try **C Ionian** and **C Mixolydian** with **Sound → Scale sound → Root drone**. Listen for B becoming B♭.

### Connect modes to a jazz ii–V–I

1. Return to **Relative modes** in **C major** and open **Loop**.
2. Select **Clear**, leave **Natural order** unchecked and pick **D Dorian → G Mixolydian → C Ionian**.
3. Choose **Apply loop**, then set **Exercise** to **Seventh arpeggio**.

The three arpeggios outline Dm7, G7 and Cmaj7. Listen for the F in G7 resolving to E in Cmaj7. Switch to **Full scale** to hear the notes around each chord.

To play the chord changes in a single bar, open **Chords & Progressions**, choose **Jazz ii–V–I** in C and set **Timing** to **1 beat each · roots** with **Rhythm** set to **As written**.

| Beat | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- |
| Chord | Dm7 | G7 | Cmaj7 | Cmaj7 |
| Root | D | G | C | C |

Play C again on beat four. For a walking bass exercise, choose **2 beats each · walk** and try approaching each new root from below.

### Practise inversions around the circle of fifths

In **Chords & Progressions**, choose **Circle of fifths**, **Major** and **All inversions**. Set the direction to ascending. Open **Loop → Select on the circle** and choose C and D as the endpoints. You'll play through C, G and D before returning to C.

Notice how the same three chord tones sound when the root, third or fifth is the lowest note.

## Shape your practice

| Control | What it does |
| --- | --- |
| **Loop** | Play once, repeat everything or repeat a selection. Pick modes in any order. For circle keys and full-bar progressions, choose the first and last items. |
| **Rhythm tools** | Preview a rhythm or build a pattern on an eighth-note or sixteenth-note grid. |
| **Sound** | Choose a bass, guitar or piano demo. Adjust the backing, metronome, count-in and practice timer. |
| **View** | Choose a four-string bass fretboard, six-string guitar fretboard or concert-pitch treble notation. |
| **Display** | Show note names, scale degrees, colours, notation and, in fretboard views, tablature. |
| **Focus** | Hide setup controls and keep the music and player in view. |

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space | Play or pause |
| L | Open loop settings |
| F | Toggle Focus |
| Esc | Close a dialog, cancel a selection or leave Focus |

## Save your own progressions

Open **Chords & Progressions**, choose **Custom** and enter one chord symbol per bar. Try this four-bar turnaround.

```text
Cmaj7 Am7 Dm7 G7
```

Choose **Use chords** to practise it. Use **Edit chords → Save line** to keep it, then reopen it from **Saved lines**.

TriadLoop stores preferences and saved lines in your browser. Use **Guide → Transfer saved lines** to export a backup before clearing browser data or moving to another device. To practise offline, choose **Guide → Save offline HTML**. Saved lines are transferred separately.

## Run locally

Open `index.html` in a browser. The app runs entirely on the client and needs no backend or API keys.

To change the app, edit the files in `src/` and run these commands from the project root with Node.js.

```sh
node build.cjs
node test.cjs
```

The build generates `index.html`, `sw.js` and the favicon files. Keep them together when publishing the site. The tests cover note spelling, fingerings, mode sequences, chord progressions, rhythm and playback.

---

Created by **Sana Ben Driss**.
