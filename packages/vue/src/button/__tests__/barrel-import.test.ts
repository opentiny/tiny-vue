import { describe, expect, test } from 'vitest'
import * as TinyVue from '@opentiny/vue'

describe('tiny-vue barrel import in vitest', () => {
  test('should import Button, FluentEditor and MindMap from @opentiny/vue without throwing', () => {
    expect(TinyVue.Button).toBeTruthy()
    expect(TinyVue.FluentEditor).toBeTruthy()
    expect(TinyVue.MindMap).toBeTruthy()
  })
})
