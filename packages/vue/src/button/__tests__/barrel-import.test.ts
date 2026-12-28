import { describe, expect, test } from 'vitest'
import { Button, FluentEditor, MindMap } from '@opentiny/vue'

describe('tiny-vue barrel import in vitest', () => {
  test('should import Button, FluentEditor and MindMap from @opentiny/vue without throwing', () => {
    expect(Button).toBeTruthy()
    expect(FluentEditor).toBeTruthy()
    expect(MindMap).toBeTruthy()
  })
})
