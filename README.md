# CIN & LLPIN Checker

A web page that checks the **format** of Indian company numbers (CIN) and LLP numbers (LLPIN), and explains what each
part means.

**Live site:** https://filesure-cin-llpin-checker-amber.vercel.app

Every push to `main` updates the live site.

**It does not look anything up in MCA records.** "Format valid" means that a number follows the rules. It does not mean
that the company or LLP exists. The project is not connected to or approved by the MCA.

## What it does

- Checks up to 2,000 numbers at once, one per line. CINs and LLPINs can be mixed.
- Shows the listing, state, year and company type of each CIN, and all six parts under "View details".
- Says what is wrong and where, for example "Position 6 is the letter O, but a digit belongs there. Did you mean 0?"
- Marks numbers that appear more than once, even when they are typed differently.
- Downloads all results as a CSV file, or copies them as text.
- Keeps your last 50 checks on a History page, with a few simple charts.

There is no server and no account. The numbers are checked in your browser, and the history is saved only there.

| | Example | Shape |
| --- | --- | --- |
| CIN | `L17110MH1973PLC019786` | 21 characters: listing, industry code, state, year, company type, registration number |
| LLPIN | `AAA-1234` | Three letters and four digits. It contains no state or year. |

## Run it

You need [Node.js](https://nodejs.org) 22.12 or a later 22.x, 24, or 26 and later.

```
npm install
npm run dev
```

Then open the address it prints.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the automated tests |
| `npm run build` | Checks the types and makes the final files in `dist/` |
| `npm run preview` | Shows those final files |

**On Windows, open the folder with a capital `C:\`.** If the path in your terminal starts with a small `c:\`, every test
file fails with "Cannot read properties of undefined (reading 'config')". Nothing is wrong with the code. Go to the
folder again with a capital letter, for example `cd "C:\Projects\filesure-cin-llpin-checker"`, and run `npm test` again.

## How the code is organised

| Folder | What is in it |
| --- | --- |
| `src/engine/` | The rules. Text goes in, results come out. It knows nothing about the page. |
| `src/data/` | The lists of state codes and company type codes, with their sources |
| `src/components/` | What you see on the page |
| `src/history/` | The saved checks and the numbers for the charts |
| `src/utils/` | CSV, copied text, screen reader messages and Undo |
| `src/hooks/` | Moving between pages, swiping, screen width and the motion setting |
| `tests/` | The automated tests |

Good places to start are `src/engine/checkIdentifiers.ts` for the rules and `src/App.tsx` for the page.

## Main decisions

- **One result for everything.** The table, the phone cards, the details, the CSV and the copied text all read the same
  result, so they cannot disagree about whether a number is valid.
- **Tidy, but never repair.** Spaces, hyphens and small letters are tidied. A wrong character is never changed. The page
  only suggests what may have been meant.
- **No guessing.** If a CIN has the wrong length, its parts may have moved, so none of them are decoded.
- **Unusual is not invalid.** A listed private company, for example, gets a note to double-check. It still counts as a
  valid format.
- **Industry codes are shown as digits only.** A CIN does not say which edition of the industry list it uses, so a name
  could be wrong.
- **Safer CSV files.** Cells that a spreadsheet could run as a formula, or turn into a date, are protected with a `'`.
- **Movement is optional.** "Pause motion" in the top bar stops it, and so does the "reduce motion" setting of the
  device. All results are on the page from the start, so nothing waits for an animation.

## Known limits

- The code lists are not official. We found no MCA page that lists every code, so they come from the sources named in
  `src/data/`. A new or rare code may be reported as not recognised.
- The company type code FLC is accepted, but our sources disagree about its meaning. The page says so.
- Industry codes and registration numbers are only checked for being digits. `000000` passes.
- The year 0000 counts as a valid format, with the note "Unusual, please double-check".
- "The year is in the future" depends on the date of your device.
- For `AAA-1234,` the message gives the wrong length, but does not name the comma as the problem.
- `AA0-1234` is reported as neither a CIN nor an LLPIN. The page does not guess that the 0 was meant as an O.
- The history is in one browser only. Clearing the browser's data deletes it.
- Accessibility has not been formally certified. NVDA, JAWS, Narrator, VoiceOver and TalkBack have not been tested. The
  Accessibility page in the app says what was.

## Libraries

React, TypeScript, Vite, Tailwind CSS, Motion, Lucide icons and Vitest. The IBM Plex and Newsreader fonts come from
Fontsource and are served with the page, so no font is loaded from another website.
