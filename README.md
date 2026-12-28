# CIN & LLPIN Checker

Checks the format of Indian company (CIN) and LLP (LLPIN) numbers and explains what each part means.
It does not look anything up in MCA records.

Paste numbers one per line, press "Check identifiers", then download the results as a CSV file or copy them as text.
Your last 50 checks are kept on the History page, in the browser's local storage only, with a few simple charts.
The example list is not saved. Everything runs in the browser. The page has not been published yet.

## Run it

You need [Node.js](https://nodejs.org) version 24 (or 22.12 and later 22.x).

```
npm install     download the libraries (once)
npm test        run the automated tests
npm run dev     start the page, then open the address it prints
npm run build   check the types and make the final files in dist/
npm run preview open those final files
```

## Libraries

React, Vite, TypeScript, Tailwind CSS, Lucide icons and Vitest. The IBM Plex fonts come from
`@fontsource`, so they are served with the page and nothing is requested from another website.
