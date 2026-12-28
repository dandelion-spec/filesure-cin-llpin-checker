const FORMATS = [
  { name: 'CIN', who: 'Company', shape: '21 letters and digits', example: 'L17110MH1973PLC019786' },
  { name: 'LLPIN', who: 'LLP', shape: '3 letters and 4 digits', example: 'AAA-1234' },
]

export function Intro() {
  return (
    <header>
      <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em] text-balance lg:text-[2.75rem]">
        CIN & LLPIN Checker
      </h1>
      <p className="mt-3 max-w-[34ch] text-lg text-quiet">
        Paste company and LLP numbers. See what each one means and what is wrong.
      </p>
      <dl className="mt-8 hidden max-w-sm lg:block">
        {FORMATS.map(({ name, who, shape, example }) => (
          <div key={name} className="border-t border-line py-4">
            <dt className="text-sm text-quiet">
              <span className="font-semibold text-ink">{name}</span> · {who}, {shape}
            </dt>
            <dd className="mt-1 font-mono text-[15px] font-medium">{example}</dd>
          </div>
        ))}
      </dl>
    </header>
  )
}
