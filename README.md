# CIN & LLPIN Checker

Checks the format of Indian company (CIN) and LLP (LLPIN) numbers and explains what each part means.
It does not look anything up in MCA records.

Work in progress: the validation engine and the page are finished. CSV export, copy, the "How this works" section and publishing come next.

## Run it

You need [Node.js](https://nodejs.org) version 24 (or 22.12 and later 22.x).

```
npm install     download the libraries (once)
npm test        run the automated tests
npm run dev     start the page, then open the address it prints
```

## Libraries

React, Vite, TypeScript, Tailwind CSS, Lucide icons and Vitest. The IBM Plex fonts come from
`@fontsource`, so they are served with the page and nothing is requested from another website.
