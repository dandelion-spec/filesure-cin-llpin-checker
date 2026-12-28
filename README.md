# CIN & LLPIN Checker

Checks the format of Indian company (CIN) and LLP (LLPIN) numbers and explains what each part means.
It does not look anything up in MCA records.

Paste numbers one per line, press "Check identifiers", then download the results as a CSV file or copy them as text.
Your last 50 checks are kept on the History page, in the browser's local storage only, with a few simple charts.
The example list is not saved. Everything runs in the browser.

## Run it

You need [Node.js](https://nodejs.org) version 24 (or 22.12 and later 22.x).

```
npm install     download the libraries (once)
npm test        run the automated tests
npm run dev     start the page, then open the address it prints
npm run build   check the types and make the final files in dist/
npm run preview open those final files
```

## Movement

- After a check, the first 12 results arrive one by one and the rest arrive together. All of them are on the
  page from the start, so nothing waits for the movement.
- Pages slide in the order of the menu. Swipe on a phone, or drag the empty background with a mouse.
- "Pause motion" in the top bar stops all of it. So does the "reduce motion" setting of the device.
- Everything obeys one switch, in `src/hooks/motionSetting.ts`. The styles are in `src/index.css`.

## Known limits

- The year 0000 counts as a valid format, with the note "Unusual, please double-check".
- For "AAA-1234," the message does not name the comma as the problem.
- "AA0-1234" is reported as neither a CIN nor an LLPIN. The page does not guess that the 0 was meant as an O.

## Libraries

React, Vite, TypeScript, Tailwind CSS, Motion, Lucide icons and Vitest. The IBM Plex and Newsreader fonts come from
`@fontsource`, so they are served with the page and nothing is requested from another website.
