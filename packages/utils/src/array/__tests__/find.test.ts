// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest'
import { find, indexOf } from '../..'

describe('find callback index through the public utils export', () => {
  it.each([0, 1, 3])('finds an element by its position %i', (position) => {
    const values = ['first', 'second', 'third', 'last']
    const predicate = vi.fn((_value: string, index: number) => index === position)

    expect(find(values, predicate)).toBe(values[position])
    expect(predicate.mock.calls.map(([, index]) => index)).toEqual(
      Array.from({ length: position + 1 }, (_, index) => index)
    )
  })

  it('distinguishes equal values by their positions', () => {
    const values = ['same', 'same', 'last']
    const predicate = vi.fn((_value: string, index: number) => index === 1)

    expect(find(values, predicate)).toBe('same')
    expect(predicate.mock.calls).toEqual([
      ['same', 0],
      ['same', 1]
    ])
  })

  it('passes every visited index when there is no match', () => {
    const predicate = vi.fn((_value: string, index: number) => index > 2)

    expect(find(['first', 'second', 'last'], predicate)).toBeUndefined()
    expect(predicate.mock.calls.map(([, index]) => index)).toEqual([0, 1, 2])
  })

  it('keeps value-only predicates and stops after the first match', () => {
    const predicate = vi.fn((value: string) => value === 'second')

    expect(find(['first', 'second', 'last'], predicate)).toBe('second')
    expect(predicate).toHaveBeenCalledTimes(2)
  })

  it('does not invoke the predicate for an empty array', () => {
    const predicate = vi.fn(() => true)

    expect(find([], predicate)).toBeUndefined()
    expect(predicate).not.toHaveBeenCalled()
  })

  it('visits sparse positions with their original indices', () => {
    const values = Array<string | undefined>(3)
    values[0] = 'first'
    values[2] = 'last'
    const predicate = vi.fn((_value: string | undefined, index: number) => index === 2)

    expect(find(values, predicate)).toBe('last')
    expect(predicate.mock.calls).toEqual([
      ['first', 0],
      [undefined, 1],
      ['last', 2]
    ])
  })

  it('reads the matched element after the predicate changes it', () => {
    const original = { name: 'original' }
    const replacement = { name: 'replacement' }
    const values = [original]
    const predicate = vi.fn((value: typeof original) => {
      values[0] = replacement
      return value === original
    })

    expect(find(values, predicate)).toBe(replacement)
    expect(predicate).toHaveBeenCalledTimes(1)
  })

  it('observes a later element changed by an earlier callback', () => {
    const values = ['first', 'second']

    expect(
      find(values, (_value, index) => {
        if (index === 0) {
          values[1] = 'updated'
        }
        return index === 1
      })
    ).toBe('updated')
  })

  it('does not visit elements appended during the search', () => {
    const values = ['first']
    const predicate = vi.fn((value: string) => {
      values.push('appended')
      return value === 'appended'
    })

    expect(find(values, predicate)).toBeUndefined()
    expect(predicate).toHaveBeenCalledTimes(1)
  })

  it('keeps visiting the initial range after the array is shortened', () => {
    const values: (string | undefined)[] = ['first', 'second', 'last']
    const visited: (string | undefined)[] = []

    expect(
      find(values, (value) => {
        visited.push(value)
        values.length = 1
        return false
      })
    ).toBeUndefined()
    expect(visited).toEqual(['first', undefined, undefined])
  })

  it('propagates predicate errors', () => {
    const error = new Error('predicate failed')

    expect(() =>
      find(['first'], () => {
        throw error
      })
    ).toThrow(error)
  })

  it('keeps unsupported runtime inputs inert', () => {
    const predicate = vi.fn(() => true)
    const arrayLike = { 0: 'first', length: 1 } as unknown as string[]

    expect(find(arrayLike, predicate)).toBeUndefined()
    expect(predicate).not.toHaveBeenCalled()
    expect(find(['first'], null as unknown as (value: string, index: number) => boolean)).toBeUndefined()
  })

  it('keeps indexOf comparator targets unchanged', () => {
    const values = [{ id: 1 }, { id: 2 }, { id: 3 }]
    const target = { id: 2 }
    const predicate = vi.fn((value: typeof target, expected: typeof target) => value.id === expected.id)

    expect(indexOf(values, target, predicate)).toBe(1)
    expect(predicate.mock.calls).toEqual([
      [values[0], target],
      [values[1], target]
    ])
  })
})
