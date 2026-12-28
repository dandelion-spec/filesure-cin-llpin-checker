// Letters 7 and 8 of a CIN.
//
// We found no official MCA page that lists every code, so this is NOT an
// official list. It was compiled from, and compared against:
//   https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html
//   https://learn.cspratik.com/docs/other-resources/state-codes-cin-format/
// New Registrar offices from 16 February 2026:
//   https://pib.gov.in/PressReleasePage.aspx?PRID=2210213

export const STATE_CODES: Readonly<Record<string, string>> = {
  AN: 'Andaman and Nicobar',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  CG: 'Chhattisgarh',
  DD: 'Daman and Diu',
  DL: 'Delhi',
  DN: 'Dadra and Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu and Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LD: 'Lakshadweep',
  LH: 'Ladakh',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OR: 'Odisha',
  OD: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TN: 'Tamil Nadu',
  TG: 'Telangana',
  TS: 'Telangana',
  TR: 'Tripura',
  UP: 'Uttar Pradesh',
  UT: 'Uttarakhand',
  UR: 'Uttarakhand',
  WB: 'West Bengal',

  // Codes of a Registrar office. Each still tells us the state.
  PN: 'Maharashtra (Pune)',
  TZ: 'Tamil Nadu (Coimbatore)',
  // In use since the Registrar changes of 16 February 2026.
  DC: 'Delhi',
  UW: 'Uttar Pradesh (Noida)',
  MR: 'Maharashtra (Navi Mumbai)',
  ME: 'Maharashtra (Nagpur)',
  WR: 'West Bengal',
}
