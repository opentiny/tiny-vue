import { mountPcMode } from '@opentiny-internal/vue-test-utils'
import { describe, expect, test } from 'vitest'
import FluentEditor from '@opentiny/vue-fluent-editor'

const waitForEditor = async (wrapper: ReturnType<typeof mountPcMode>) => {
  for (let i = 0; i < 200; i++) {
    if (wrapper.find('.ql-editor').exists()) {
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}

describe('fluent-editor vitest import', () => {
  test('should import FluentEditor without throwing', () => {
    expect(FluentEditor).toBeTruthy()
    expect(FluentEditor.name).toContain('FluentEditor')
  })

  test('should mount FluentEditor without throwing when editor module loads asynchronously', async () => {
    const wrapper = mountPcMode(FluentEditor)

    expect(wrapper.find('.tiny-editor-wrapper').exists()).toBe(true)

    await waitForEditor(wrapper)

    expect(wrapper.find('.ql-editor').exists()).toBe(true)
    wrapper.unmount()
  })

  test('should expose doPreview before the editor module finishes loading', () => {
    const wrapper = mountPcMode(FluentEditor)

    expect(typeof wrapper.vm.doPreview).toBe('function')
    expect(() => wrapper.vm.doPreview('https://example.com/preview.png')).not.toThrow()
    wrapper.unmount()
  })
})
