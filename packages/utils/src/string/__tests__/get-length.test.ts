// @vitest-environment jsdom

import { describe, expect, it } from 'vitest'
import { getLength } from '../../index'

describe.each(['UTF-8', 'utf8'])('getLength with %s', (encoding) => {
  it.each([
    { name: 'counts an emoji as four UTF-8 bytes', value: '\u{1F600}', expected: 4 },
    { name: 'counts a supplementary letter as four UTF-8 bytes', value: '\u{10348}', expected: 4 },
    { name: 'counts the first supplementary code point', value: '\u{10000}', expected: 4 },
    { name: 'counts the last Unicode code point', value: '\u{10FFFF}', expected: 4 },
    { name: 'counts ASCII surrounding a surrogate pair', value: 'a\u{1F600}z', expected: 6 },
    { name: 'counts consecutive identical surrogate pairs', value: '\u{1F600}\u{1F600}', expected: 8 },
    { name: 'counts consecutive different surrogate pairs', value: '\u{1F600}\u{10348}', expected: 8 },
    { name: 'counts mixed one, two, three and four-byte characters', value: 'A\u07FF\u0800\u{1F600}', expected: 10 }
  ])('$name', ({ value, expected }) => {
    expect(getLength(value, encoding)).toBe(expected)
  })

  it.each([
    { name: 'preserves empty strings', value: '', expected: 0 },
    { name: 'preserves the one-byte boundary', value: '\u007F', expected: 1 },
    { name: 'preserves the first two-byte character', value: '\u0080', expected: 2 },
    { name: 'preserves the last two-byte character', value: '\u07FF', expected: 2 },
    { name: 'preserves the first three-byte character', value: '\u0800', expected: 3 },
    { name: 'preserves the last BMP code unit', value: '\uFFFF', expected: 3 },
    { name: 'preserves an unpaired high surrogate', value: '\uD800', expected: 3 },
    { name: 'preserves an unpaired low surrogate', value: '\uDC00', expected: 3 },
    { name: 'does not consume ASCII after an unpaired high surrogate', value: '\uD800a', expected: 4 },
    { name: 'does not consume BMP text after an unpaired low surrogate', value: '\uDC00\u597D', expected: 6 }
  ])('$name', ({ value, expected }) => {
    expect(getLength(value, encoding)).toBe(expected)
  })
})

describe('getLength other rules', () => {
  it('preserves UTF-16 byte counting', () => {
    expect(getLength('\u{1F600}', 'UTF-16')).toBe(4)
  })

  it('preserves basic character counting', () => {
    expect(getLength('\u{1F600}', 'basic')).toBe(1)
  })

  it('preserves the default length rule', () => {
    expect(getLength('\u{1F600}', undefined)).toBe(4)
  })

  it('preserves a custom length rule', () => {
    expect(getLength('a\u{1F600}', (value) => value.length)).toBe(3)
  })
})
