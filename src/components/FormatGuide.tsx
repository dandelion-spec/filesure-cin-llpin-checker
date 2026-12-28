const FORMATS = [
  { name: 'CIN', who: 'Company', shape: '21 letters and digits', example: 'L17110MH1973PLC019786' },
  { name: 'LLPIN', who: 'LLP', shape: '3 letters and 4 digits', example: 'AAA-1234' },
]

/** The shape of each number. Shown under the box until there are results. */
export function FormatGuide() {
  return (
    <dl className="mx-auto mt-6 grid max-w-[47.5rem] grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-4 px-4 sm:grid-cols-2 sm:px-6">
      {FORMATS.map(({ name, who, shape, example }) => (
        <div key={name}>
          <dt className="text-sm text-quiet">
            <span className="font-semibold text-ink">{name}</span> · {who}, {shape}
          </dt>
          <dd className="mt-0.5 font-mono text-[0.9375rem] font-medium break-all">{example}</dd>
        </div>
      ))}
    </dl>
  )
}
