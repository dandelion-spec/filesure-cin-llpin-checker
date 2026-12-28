import type { Fact } from './types'

export const known = (text: string): Fact => ({ status: 'known', text })
export const unconfirmed = (text: string): Fact => ({ status: 'unconfirmed', text })
export const faulty = (text: string): Fact => ({ status: 'faulty', text })
export const notInLlpin: Fact = { status: 'not-contained', text: 'Not contained in an LLPIN' }
export const notApplicable: Fact = { status: 'not-applicable', text: 'Does not apply' }
export const unreadable: Fact = { status: 'unreadable', text: 'Could not be decoded' }
