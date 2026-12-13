/**
 * Copyright (c) 2022 - present TinyVue Authors.
 * Copyright (c) 2022 - present Huawei Cloud Computing Technologies Co., Ltd.
 *
 * Use of this source code is governed by an MIT-style license.
 *
 * THE OPEN SOURCE SOFTWARE IN THIS PRODUCT IS DISTRIBUTED IN THE HOPE THAT IT WILL BE USEFUL,
 * BUT WITHOUT ANY WARRANTY, WITHOUT EVEN THE IMPLIED WARRANTY OF MERCHANTABILITY OR FITNESS FOR
 * A PARTICULAR PURPOSE. SEE THE APPLICABLE LICENSES FOR MORE DETAILS.
 *
 */

import { describe, expect, it } from 'vitest'
import { isEachEqual, isEqual } from '..'

const nestedTypeChanges = [
  { name: 'object to null', source: { value: { id: 1 } }, target: { value: null } },
  { name: 'object to undefined', source: { value: { id: 1 } }, target: { value: undefined } },
  { name: 'array to null', source: { value: [1] }, target: { value: null } },
  { name: 'array to undefined', source: { value: [1] }, target: { value: undefined } },
  { name: 'object in an array to null', source: [{ value: { id: 1 } }], target: [{ value: null }] },
  { name: 'array in an array to null', source: [{ value: [1] }], target: [{ value: null }] },
  { name: 'deep object to null', source: { value: { details: { id: 1 } } }, target: { value: { details: null } } },
  { name: 'deep array to null', source: { value: { details: [1] } }, target: { value: { details: null } } }
]

describe('object equality', () => {
  describe('isEqual', () => {
    it.each(nestedTypeChanges)('returns false for $name in either direction', ({ source, target }) => {
      expect(isEqual(source, target)).toBe(false)
      expect(isEqual(target, source)).toBe(false)
    })

    it('compares equal nested objects and arrays', () => {
      const source = { details: { id: 1, values: [null, { label: 'one' }] } }
      const target = { details: { values: [null, { label: 'one' }], id: 1 } }

      expect(isEqual(source, target)).toBe(true)
      expect(isEqual(target, source)).toBe(true)
    })

    it('returns false for different scalar values and missing properties', () => {
      expect(isEqual({ details: { id: 1 } }, { details: { id: 2 } })).toBe(false)
      expect(isEqual({ details: { id: 1 } }, { details: {} })).toBe(false)
    })

    it('preserves shallow comparison of object references', () => {
      const details = { id: 1 }

      expect(isEqual({ details }, { details }, false)).toBe(true)
      expect(isEqual({ details }, { details: { id: 1 } }, false)).toBe(false)
    })

    it('compares only the selected fields', () => {
      const source = { details: { id: 1 }, label: 'one' }
      const target = { details: { id: 1 }, label: 'two' }

      expect(isEqual(source, target, true, ['details'])).toBe(true)
      expect(isEqual(source, { details: null }, true, ['details'])).toBe(false)
    })
  })

  describe('isEachEqual', () => {
    it.each(nestedTypeChanges)('returns false for $name in either direction', ({ source, target }) => {
      expect(isEachEqual(source, target, true)).toBe(false)
      expect(isEachEqual(target, source, true)).toBe(false)
    })

    it('preserves directional comparison of source properties', () => {
      const source = { details: { id: 1 } }
      const target = { details: { id: 1, label: 'one' }, extra: true }

      expect(isEachEqual(source, target, true)).toBe(true)
      expect(isEachEqual(target, source, true)).toBe(false)
      expect(isEqual(source, target)).toBe(false)
    })

    it('compares nested arrays by their values and length', () => {
      expect(isEachEqual({ values: [1, null, { id: 2 }] }, { values: [1, null, { id: 2 }] }, true)).toBe(true)
      expect(isEachEqual({ values: [1] }, { values: [1, 2] }, true)).toBe(false)
    })
  })
})
