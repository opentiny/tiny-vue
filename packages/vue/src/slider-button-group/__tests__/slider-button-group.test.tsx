import { mountPcMode } from '@opentiny-internal/vue-test-utils'
import { describe, expect, test, vi, beforeEach } from 'vitest'
import { nextTick, ref } from 'vue'
import SliderButtonGroup from '@opentiny/vue-slider-button-group'

describe('slider-button-group ResizeObserver', () => {
  const observe = vi.fn()
  const unobserve = vi.fn()
  const disconnect = vi.fn()

  beforeEach(() => {
    observe.mockClear()
    unobserve.mockClear()
    disconnect.mockClear()
    // jsdom 未实现 IntersectionObserver（watchVisible 需要），补一个空实现
    global.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver
    // 覆盖 vitest.setup.ts 中的空实现，便于断言 observe/unobserve 的调用
    global.ResizeObserver = class {
      callback: ResizeObserverCallback
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback
      }
      observe = observe
      unobserve = unobserve
      disconnect = disconnect
    } as unknown as typeof ResizeObserver
  })

  test('挂载后动态新增的按钮会被 observe，移除时会 unobserve', async () => {
    const options = ref<{ text: string; value: string }[]>([])
    const wrapper = mountPcMode(() => <SliderButtonGroup options={options.value} modelValue="" />)
    await nextTick()

    // 初始 options 为空：只 observe 了容器 sliderButtonBox
    expect(observe).toHaveBeenCalledTimes(1)
    expect(observe.mock.calls[0][0]).toBe(wrapper.find('.tiny-slider-button-group-box').element)

    // 动态新增按钮：每个新按钮的 DOM 都要补注册到同一个 observer
    options.value = [
      { text: '按钮一', value: 'a' },
      { text: '按钮二', value: 'b' }
    ]
    await nextTick()
    await nextTick()

    const buttons = wrapper.findAll('.tiny-slider-button')
    expect(buttons.length).toBe(2)
    expect(observe).toHaveBeenCalledTimes(3)
    const observedElements = observe.mock.calls.map((call) => call[0])
    buttons.forEach((btn) => expect(observedElements).toContain(btn.element))

    // 移除一个按钮：对应 DOM 要 unobserve，防止内存泄露
    const removed = buttons[0].element
    options.value = [{ text: '按钮二', value: 'b' }]
    await nextTick()
    await nextTick()

    expect(unobserve).toHaveBeenCalledWith(removed)

    // 组件卸载：observer 断开
    wrapper.unmount()
    expect(disconnect).toHaveBeenCalled()
  })

  test('初始渲染的按钮在 mounted 时被 observe', async () => {
    const options = [
      { text: '按钮一', value: 'a' },
      { text: '按钮二', value: 'b' }
    ]
    const wrapper = mountPcMode(() => <SliderButtonGroup options={options} modelValue="a" />)
    await nextTick()

    // 容器 + 2 个按钮
    expect(observe).toHaveBeenCalledTimes(3)
    const observedElements = observe.mock.calls.map((call) => call[0])
    wrapper.findAll('.tiny-slider-button').forEach((btn) => expect(observedElements).toContain(btn.element))
  })
})
