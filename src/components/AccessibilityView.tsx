import type { ReactNode } from 'react'
import { PageTitle } from './PageTitle'
import { Reveal } from './Reveal'

function Topic({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Reveal className="border-t border-line py-6 first:border-t-0 first:pt-0 last:pb-0">
      <section>
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="mt-2 space-y-2">{children}</div>
      </section>
    </Reveal>
  )
}

const List = ({ children }: { children: ReactNode }) => <ul className="list-disc space-y-1.5 pl-5">{children}</ul>

/** Only says what the page does and what was really tested. */
export function AccessibilityView() {
  return (
    <div className="mx-auto max-w-[47.5rem]">
      <PageTitle view="accessibility" title="Accessibility">
        <p>How to use this checker with a screen reader, a keyboard or larger text.</p>
      </PageTitle>

      <div className="surface mt-8 p-4 sm:p-8">
        <Topic title="Screen readers">
          <p>
            This page has no screen reader of its own. It is built to work with the one on your device, such as NVDA or
            Narrator on Windows, VoiceOver on Apple devices, or TalkBack on Android.
          </p>
          <List>
            <li>Each page has one main heading. Sections and saved checks have headings too.</li>
            <li>The top bar, the main content and the bottom bar are marked as separate areas you can jump to.</li>
            <li>The first link on every page skips to the main content.</li>
          </List>
        </Topic>

        <Topic title="Names of fields and buttons">
          <List>
            <li>The text box is called “CINs and LLPINs, one per line”. Its hint describes both formats.</li>
            <li>Every button says what it does. Repeated ones include their line or date, such as “View details for line 3”.</li>
            <li>Icons are decoration. The words beside them say the same thing.</li>
          </List>
        </Topic>

        <Topic title="How results are announced">
          <List>
            <li>After a check you hear the counts, such as “Check finished. 4 checked, 2 valid, 2 invalid, 1 duplicate.”</li>
            <li>The whole list is never read out by itself.</li>
            <li>Copy, download, paste, clear, undo and delete each give one short message.</li>
          </List>
        </Topic>

        <Topic title="Finding errors and details">
          <List>
            <li>If the box is empty, the focus goes back to it and the error is read with it.</li>
            <li>On a wide screen the results are a table. The main error is in the row below its number.</li>
            <li>On a narrow screen, or with large text, each result is a card with its number as a heading.</li>
            <li>“View details” opens the parts of the number, every problem and what was checked. It says whether it is open.</li>
          </List>
        </Topic>

        <Topic title="Keyboard">
          <List>
            <li>Tab moves forward and Shift+Tab moves back, in reading order.</li>
            <li>Enter or Space presses a button. Enter opens a link.</li>
            <li>On a computer, Enter in the text box checks the list and Shift+Enter starts a new line.</li>
            <li>On a phone or tablet, Enter starts a new line and “Check identifiers” checks the list.</li>
            <li>Escape closes the question that appears before the history is cleared.</li>
            <li>A dark green outline shows where you are.</li>
          </List>
        </Topic>

        <Topic title="Zoom and larger text">
          <p>
            Use your browser’s zoom, up to 400%, or a larger default font size. The layout becomes one column and does
            not scroll sideways.
          </p>
        </Topic>

        <Topic title="Less motion">
          <p>
            If your device is set to reduce motion, the page shows changes at once, without animation. On other devices,
            “Pause motion” in the top bar does the same, and this browser remembers it.
          </p>
          <p>Swiping sideways between pages is optional. The menu does the same.</p>
        </Topic>

        <Topic title="High contrast and colour">
          <List>
            <li>In Windows contrast themes the page uses your colours, and buttons and cards keep their borders.</li>
            <li>Valid and invalid are always written in words, never shown by colour alone.</li>
          </List>
        </Topic>

        <Topic title="What we have tested">
          <p>
            In December 2026 we tested with the keyboard, with automatic checks in Chrome, Firefox and WebKit (the engine
            of Safari), and with the Orca screen reader in Chrome on Linux.
          </p>
          <p>
            We have not tested NVDA, JAWS, Narrator, VoiceOver or TalkBack yet, so some things may sound different there.
            These checks are not a formal accessibility certification.
          </p>
        </Topic>
      </div>
    </div>
  )
}
