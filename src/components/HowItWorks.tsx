import { ChevronDown } from 'lucide-react'
import type { ReactNode, RefObject } from 'react'
import { Expandable } from './Expandable'

const CIN_PARTS: [example: string, name: string, meaning: string][] = [
  ['L', 'Listing', 'L means listed on a stock exchange. U means unlisted.'],
  ['17110', 'Industry code', 'Five digits for the main activity. We show the digits only, because the CIN does not say which edition of the list was used.'],
  ['MH', 'State', 'Two letters for the state, or for a Registrar office in it. MH is Maharashtra.'],
  ['1973', 'Year', 'The year of incorporation. It cannot be in the future.'],
  ['PLC', 'Company type', 'Three letters. PLC is a public limited company and PTC a private one.'],
  ['019786', 'Registration number', 'Six digits given by the Registrar of Companies.'],
]

const SOURCES: [name: string, use: string, url: string][] = [
  ['Ministry of Corporate Affairs (MCA)', 'to look up a company or LLP', 'https://www.mca.gov.in/'],
  ['MCA list of LLPs, 2012 (PDF)', 'LLPIN format', 'https://www.mca.gov.in/Ministry/pdf/List%20of%20LLPs-2012.pdf'],
  ['Press Information Bureau', 'new Registrar offices from February 2026', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2210213'],
  ['TaxGuru', 'parts of a CIN and company types', 'https://taxguru.in/company-law/corporate-identity-number-cin-structure-cin.html'],
  ['Falcon Ebiz', 'state and Registrar office codes', 'https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html'],
  ['CS Pratik K Shah', 'second list of state codes', 'https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/'],
]

function Topic({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="font-semibold">{title}</h3>
      <div className="mt-1.5 space-y-2 text-[0.9375rem] leading-6">{children}</div>
    </section>
  )
}

/** What the page checks, what it does not, and where the rules come from. */
export function HowItWorksContent() {
  return (
    <div className="space-y-7 px-4 pt-2 pb-6 sm:px-6">
      <div className="grid gap-7 sm:grid-cols-2 sm:gap-8">
        <Topic title="What is a CIN?">
          <p>
            A Corporate Identification Number identifies a company in India. It has 21 letters and
            digits, and the Registrar of Companies gives it when the company is formed.
          </p>
        </Topic>
        <Topic title="What is an LLPIN?">
          <p>
            A Limited Liability Partnership Identification Number identifies an LLP. It has three
            letters and four digits, such as AAA-1234.
          </p>
        </Topic>
      </div>

      <Topic title="How a CIN is read">
        <p className="wrap-anywhere">Each part has a fixed place. This is how L17110MH1973PLC019786 splits up:</p>
        <dl className="divide-y divide-line border-y border-line">
          {CIN_PARTS.map(([example, name, meaning]) => (
            <div key={name} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 big-text:grid-cols-1 py-2.5 sm:grid-cols-[4.5rem_10rem_minmax(0,1fr)]">
              <dt className="contents">
                <span className="font-mono font-medium text-ink">{example}</span>{' '}
                <span className="font-medium text-ink">{name}</span>
              </dt>
              <dd className="col-start-2 big-text:col-start-1 sm:col-start-3">{meaning}</dd>
            </div>
          ))}
        </dl>
      </Topic>

      <Topic title="How an LLPIN is checked">
        <p>
          We look for three letters, then four digits. The hyphen is optional, and we add it for you.
          An LLPIN contains no state, year or company type, so none are shown.
        </p>
      </Topic>

      <div className="grid gap-7 sm:grid-cols-2 sm:gap-8">
        <Topic title="What we check">
          <ul className="list-disc space-y-1 pl-5">
            <li>The length, and letters and digits in the right places</li>
            <li>The listing letter, state code and company type code</li>
            <li>That the year is not in the future</li>
            <li>Numbers that appear more than once in your list</li>
          </ul>
        </Topic>
        <Topic title="What we do not check">
          <ul className="list-disc space-y-1 pl-5">
            <li>Whether the company or LLP exists or is still running</li>
            <li>Its name, directors, filings, GST or PAN</li>
            <li>Whether the industry code is in use</li>
          </ul>
        </Topic>
      </div>

      <Topic title="Why a valid format is not proof">
        <p>
          Anyone can write a number that follows the rules. Only MCA records show whether it was ever
          given to a company or LLP, and this page does not connect to them. Before you rely on a
          number, look it up on the MCA website.
        </p>
      </Topic>

      <Topic title="Sources">
        <p>
          We found no MCA page that lists every code, so our code lists are not official. A new code
          may be missing.
        </p>
        <ul>
          {SOURCES.map(([name, use, url]) => (
            <li key={url} className="py-1.5">
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-block rounded py-1 font-medium text-main underline underline-offset-4 transition-colors duration-150 hover:text-main-dark"
              >
                {name}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              : {use}
            </li>
          ))}
        </ul>
      </Topic>

      <p className="border-t border-line pt-4 text-sm text-quiet">
        The numbers you paste are checked in your browser. They are not sent anywhere.
        Recent checks are saved in this browser only, and you can delete them on the History page.
      </p>
    </div>
  )
}

interface HowItWorksProps {
  open: boolean
  onToggle: () => void
  buttonRef: RefObject<HTMLButtonElement | null>
}

export function HowItWorks({ open, onToggle, buttonRef }: HowItWorksProps) {
  return (
    <section id="how" className="surface mx-auto mt-8 max-w-[47.5rem] overflow-hidden">
      <h2>
        <button
          type="button"
          ref={buttonRef}
          aria-expanded={open}
          aria-controls={open ? 'how-it-works' : undefined}
          onClick={onToggle}
          className="flex min-h-16 w-full items-center justify-between gap-4 rounded-2xl px-4 text-left font-medium transition-colors duration-150 hover:bg-soft hover:text-main focus-visible:-outline-offset-2 sm:px-6"
        >
          How this works
          <ChevronDown
            size={20}
            aria-hidden
            className={`shrink-0 text-accent transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </h2>
      <Expandable open={open}>
        <div id="how-it-works">
          <HowItWorksContent />
        </div>
      </Expandable>
    </section>
  )
}
