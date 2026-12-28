import { mountPcMode } from '@opentiny-internal/vue-test-utils'
import { describe, expect, test } from 'vitest'
import MindMap from '@opentiny/vue-mind-map'

const ensureMindMapEnv = () => {
  if (typeof window.matchMedia !== 'function') {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener() {},
        removeListener() {},
        addEventListener() {},
        removeEventListener() {},
        dispatchEvent() {
          return false
        }
      }) as MediaQueryList
  }

  if (typeof Element.prototype.scrollTo !== 'function') {
    Element.prototype.scrollTo = () => {}
  }

  if (typeof globalThis.DOMRect === 'undefined') {
    globalThis.DOMRect = class DOMRect {
      x: number
      y: number
      width: number
      height: number
      top: number
      left: number
      bottom: number
      right: number

      constructor(x = 0, y = 0, width = 0, height = 0) {
        this.x = x
        this.y = y
        this.width = width
        this.height = height
        this.top = y
        this.left = x
        this.bottom = y + height
        this.right = x + width
      }

      toJSON() {
        return {}
      }

      static fromRect(rect?: DOMRectInit) {
        return new DOMRect(rect?.x, rect?.y, rect?.width, rect?.height)
      }
    }
  }
}

const waitForText = async (wrapper: ReturnType<typeof mountPcMode>, text: string) => {
  for (let i = 0; i < 40; i++) {
    if (wrapper.text().includes(text)) {
      return
    }

    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}

describe('mind-map vitest import', () => {
  test('should import MindMap without throwing getAttribute error', () => {
    expect(MindMap).toBeTruthy()
    expect(MindMap.name).toContain('MindMap')
  })

  test('should mount MindMap and apply modelValue after asynchronous module load', async () => {
    ensureMindMapEnv()

    const wrapper = mountPcMode(MindMap, {
      props: {
        modelValue: {
          nodeData: {
            id: 'root',
            topic: 'root-topic'
          }
        }
      }
    })

    await waitForText(wrapper, 'root-topic')

    expect(wrapper.text()).toContain('root-topic')

    await wrapper.setProps({
      modelValue: {
        nodeData: {
          id: 'root',
          topic: 'updated-topic'
        }
      }
    })
    await waitForText(wrapper, 'updated-topic')

    expect(wrapper.text()).toContain('updated-topic')
    wrapper.unmount()
  })
})
