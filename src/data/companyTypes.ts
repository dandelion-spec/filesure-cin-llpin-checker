// Letters 13 to 15 of a CIN.
//
// Not an official list: we found no MCA page with every code. Sources:
//   https://taxguru.in/company-law/corporate-identity-number-cin-structure-cin.html
//   https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
//   https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/

export interface CompanyType {
  name: string
  /** False when our sources disagree about what the code means. */
  confirmed: boolean
}

const type = (name: string): CompanyType => ({ name, confirmed: true })

export const COMPANY_TYPES: Readonly<Record<string, CompanyType>> = {
  PLC: type('Public limited company'),
  PTC: type('Private limited company'),
  OPC: type('One person company'),
  NPL: type('Not-for-profit company (section 8, earlier section 25)'),
  GOI: type('Government company (Government of India)'),
  SGC: type('Government company (State government)'),
  FTC: type('Private company, subsidiary of a foreign company'),
  ULL: type('Public company, unlimited liability'),
  ULT: type('Private company, unlimited liability'),
  GAP: type('Public company, guarantee or association type'),
  GAT: type('Private company, guarantee or association type'),
  // One source says "financial leasing company", another says "public
  // subsidiary of a foreign company". We say so instead of picking one.
  FLC: { name: 'Recognised code (FLC), meaning not confirmed', confirmed: false },
}
