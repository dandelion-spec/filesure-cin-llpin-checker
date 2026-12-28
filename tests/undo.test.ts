// When "Undo" is offered, and what it brings back.
import { describe, expect, it } from 'vitest'
import { EXAMPLE } from '../src/example'
import { undoFor } from '../src/utils/undo'

const MESSAGE = 'Your list was cleared.'

describe('Undo', () => {
  it('is offered when the example is cleared or replaced', () => {
    expect(undoFor(EXAMPLE, '', MESSAGE)).toEqual({ text: EXAMPLE, message: MESSAGE })
    expect(undoFor(EXAMPLE, 'AAA-8637', MESSAGE)?.text).toBe(EXAMPLE)
  })
  it('is offered when the user’s own list is cleared or replaced', () => {
    expect(undoFor('AAA-8637', '', MESSAGE)?.text).toBe('AAA-8637')
    expect(undoFor('AAA-8637', EXAMPLE, MESSAGE)?.text).toBe('AAA-8637')
  })
  it('brings back exactly the previous text, with its spaces and empty lines', () => {
    const typed = '  aaa 8637 \n\n\tL17110MH1973PLC019786\n\n'
    expect(undoFor(typed, '', MESSAGE)?.text).toBe(typed)
  })
  it.each(['', ' ', '\n\n'])('is not offered when the box was empty (%j)', (empty) => {
    expect(undoFor(empty, EXAMPLE, MESSAGE)).toBeNull()
  })
  it('is not offered when the text did not change', () => {
    expect(undoFor(EXAMPLE, EXAMPLE, MESSAGE)).toBeNull()
    expect(undoFor('AAA-8637', 'AAA-8637', MESSAGE)).toBeNull()
  })
})
