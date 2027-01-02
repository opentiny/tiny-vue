import { describe, expect, test, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import Grid from '@opentiny/vue-grid'
import GridColumn from '@opentiny/vue-grid-column'

const waitFrames = async (rounds = 4) => {
  for (let i = 0; i < rounds; i++) {
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
}

describe('TinyGrid fixed column scroll shadow (#4371)', () => {
  test('updates fixed shadow classes on initial load, scroll, reload, and overflow changes', async () => {
    let containerWidth = 900
    let bodyEl: HTMLElement | null = null
    let scrollLeftVal = 0

    vi.stubGlobal(
      'IntersectionObserver',
      class {
        private cb: IntersectionObserverCallback
        constructor(cb: IntersectionObserverCallback) {
          this.cb = cb
        }
        observe(target: Element) {
          this.cb([{ isIntersecting: true, target } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
        }
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return []
        }
      }
    )

    // Mock ResizeObserver so bodyClientWidth updates when observed / triggered
    const observers: Array<{ cb: ResizeObserverCallback; targets: Set<Element> }> = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        private cb: ResizeObserverCallback
        private targets = new Set<Element>()
        constructor(cb: ResizeObserverCallback) {
          this.cb = cb
          observers.push({ cb, targets: this.targets })
        }
        observe(target: Element) {
          this.targets.add(target)
          if (target.classList.contains('tiny-grid__body-wrapper')) {
            bodyEl = target as HTMLElement
            Object.defineProperties(bodyEl, {
              clientWidth: { configurable: true, get: () => containerWidth },
              offsetWidth: { configurable: true, get: () => containerWidth },
              offsetHeight: { configurable: true, get: () => 300 },
              scrollWidth: { configurable: true, get: () => 1260 },
              scrollLeft: {
                configurable: true,
                get: () => scrollLeftVal,
                set: (v: number) => {
                  scrollLeftVal = v
                }
              }
            })
            this.cb([{ target } as ResizeObserverEntry], this)
          }
        }
        unobserve(target: Element) {
          this.targets.delete(target)
        }
        disconnect() {
          this.targets.clear()
        }
      }
    )

    const tableData = ref<Array<Record<string, string>>>([])

    const wrapper = mount({
      setup() {
        return () => (
          <Grid data={tableData.value} height="300">
            <GridColumn type="index" width="60" fixed="left" />
            <GridColumn field="name" title="名称" width="200" />
            <GridColumn field="desc" title="描述" width="400" />
            <GridColumn field="addr" title="地址" width="400" />
            <GridColumn title="操作" width="200" fixed="right" />
          </Grid>
        )
      }
    })

    await waitFrames()

    // Async load data (reproducing #4371)
    tableData.value = Array.from({ length: 5 }, (_, i) => ({
      name: `名称 ${i + 1}`,
      desc: `描述 ${i + 1}`,
      addr: `地址 ${i + 1}`
    }))
    await waitFrames()

    const tableRoot = wrapper.find('.tiny-grid__wrapper .tiny-grid')
    expect(tableRoot.exists()).toBe(true)
    expect(wrapper.find('.fixed__column.fixed-right-first__column').exists()).toBe(true)
    // At initial scrollLeft = 0 with horizontal overflow (1260 > 900):
    // right fixed shadow must show, left fixed shadow must not show.
    expect(tableRoot.classes()).toContain('tiny-grid-fixed__right')
    expect(tableRoot.classes()).not.toContain('tiny-grid-fixed__left')

    // Scroll to the middle -> both left and right shadows show
    scrollLeftVal = 150
    bodyEl!.dispatchEvent(new Event('scroll'))
    await waitFrames()
    expect(tableRoot.classes()).toContain('tiny-grid-fixed__left')
    expect(tableRoot.classes()).toContain('tiny-grid-fixed__right')

    // Scroll to the far right (max = 1260 - 900 = 360) -> right shadow must disappear!
    scrollLeftVal = 360
    bodyEl!.dispatchEvent(new Event('scroll'))
    await waitFrames()
    expect(tableRoot.classes()).toContain('tiny-grid-fixed__left')
    expect(tableRoot.classes()).not.toContain('tiny-grid-fixed__right')

    // Reload data resets scrollLeft to 0 -> left shadow disappears, right shadow reappears
    scrollLeftVal = 0
    tableData.value = []
    await waitFrames()
    tableData.value = [{ name: '新数据', desc: 'desc', addr: 'addr' }]
    await waitFrames()
    expect(tableRoot.classes()).not.toContain('tiny-grid-fixed__left')
    expect(tableRoot.classes()).toContain('tiny-grid-fixed__right')

    // Resize wider so no horizontal overflow (1300 >= 1260) -> neither shadow should be active
    containerWidth = 1300
    for (const obs of observers) {
      if (bodyEl && obs.targets.has(bodyEl)) {
        obs.cb([{ target: bodyEl } as ResizeObserverEntry], {} as ResizeObserver)
      }
    }
    await wrapper.findComponent(Grid).vm.$refs.tinyTable.recalculate()
    await waitFrames()
    expect(tableRoot.classes()).not.toContain('tiny-grid-fixed__left')
    expect(tableRoot.classes()).not.toContain('tiny-grid-fixed__right')

    vi.unstubAllGlobals()
    wrapper.unmount()
  })
})
