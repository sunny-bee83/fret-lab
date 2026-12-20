# Fret Lab

Practise bass or guitar with the circle of fifths, chords, inversions and scales. See the same notes on the fretboard, in standard notation and in tab. Use the demo, adjust the tempo and practise from memory by turning off colour or labels.

## Open locally

Open the top-level **index.html** in a modern browser. Select your instrument and press Play. Audio starts after a user action. Press F for Focus and Escape to leave it. No installation, database or account is needed.

## Publish with GitHub Pages

1. Unzip the download and open the folder containing index.html.
2. Create a repository at [github.com/new](https://github.com/new). Name it **fret-lab**, set visibility to **Public** and enable **Add a README** to create the main branch. Public visibility makes all uploaded files readable by anyone.
3. Choose **Add file → Upload files**. Drag the contents of the extracted folder into the uploader, including the src folder. Keep index.html at the top level. Do not upload the ZIP or its enclosing folder. Replace the starter README with this one and commit to main.
4. Open **Settings → Pages**. Set **Source** to **Deploy from a branch**. Select **main** and **/ (root)**, then **Save**.
5. After publishing, open **Settings → Pages → Visit site**. For a personal account, the usual URL is https://YOUR-USERNAME.github.io/fret-lab/ with your GitHub username in place of YOUR-USERNAME.

Allow up to ten minutes. If you see a 404 or the README, check that index.html is lowercase and directly beside README.md on the published branch. Look in Actions for the Pages deployment status.

## Make changes

The homepage is prebuilt. GitHub Pages serves it directly. No build workflow, npm install or credentials are required.

For development, edit the files under src, then run these commands at the repository root with Node.js 22 or newer.

```sh
node build.cjs
node test.cjs
```

Commit the updated source and generated index.html together. Editing only the generated file will lose those changes at the next build. Publishing from main does not run the build script automatically.

| File | Purpose |
| --- | --- |
| index.html | Ready-to-publish app with embedded fonts, styles, scripts and offline download |
| src/template.html | Interface, theory, exercise patterns and Web Audio |
| src/theme.css | Bauhaus design and responsive layout |
| src/palette.js | Note spelling, permanent colours and label contrast |
| src/fonts.css | Local DM Sans and Poppins fonts and their SIL Open Font Licenses |
| src/roadmap.html | Learning research and priorities shown in Guide |
| build.cjs | Builds the standalone homepage |
| test.cjs | Checks music, fingering, playback logic and colour contrast |

## Privacy and licensing

The app has no backend, microphone capture, analytics or paid API calls. External research links open third-party websites. Hosting services operate under their own privacy policies. The bundled font licences apply to the fonts. No software licence has been chosen for the application code.

[GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
