import { mountPcMode } from '@opentiny-internal/vue-test-utils'
import TreeMenu from '@opentiny/vue-tree-menu'
import { iconFile } from '@opentiny/vue-icon'
import { afterEach, describe, expect, test, vi } from 'vitest'

describe('TreeMenu bottom collapse events', () => {
  const wrappers: ReturnType<typeof mountPcMode>[] = []
  const IconFile = iconFile()
  const mountTreeMenu = (props: Record<string, unknown> = {}) => {
    const wrapper = mountPcMode(TreeMenu, {
      props: {
        data: [
          { id: 'home', label: '首页', customIcon: IconFile },
          {
            id: 'guide',
            label: '指南',
            customIcon: IconFile,
            children: [{ id: 'installation', label: '引入组件' }]
          }
        ],
        showExpand: true,
        ...props
      }
    })
    wrappers.push(wrapper)
    return wrapper
  }

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    vi.restoreAllMocks()
  })

  test('should emit the new collapsed state once per bottom button click', async () => {
    const wrapper = mountTreeMenu()
    const button = () => wrapper.find('.tiny-tree-menu__expand .tiny-svg')

    expect(wrapper.classes()).not.toContain('is-expand')
    expect(wrapper.emitted('menu-collapse-change')).toBeUndefined()

    await button().trigger('click')

    expect(wrapper.classes()).toContain('is-expand')
    expect(wrapper.emitted('menu-collapse-change')).toEqual([[true]])

    await button().trigger('click')

    expect(wrapper.classes()).not.toContain('is-expand')
    expect(wrapper.emitted('menu-collapse-change')).toEqual([[true], [false]])
    expect(wrapper.emitted('collapse-change')).toBeUndefined()
    expect(wrapper.emitted('node-click')).toBeUndefined()
    expect(wrapper.emitted('node-expand')).toBeUndefined()
    expect(wrapper.emitted('node-collapse')).toBeUndefined()
  })

  test('should emit false when a node click restores the expanded menu', async () => {
    const wrapper = mountTreeMenu()
    await wrapper.find('.tiny-tree-menu__expand .tiny-svg').trigger('click')

    await wrapper.find('.tiny-tree-node__content').trigger('click')

    expect(wrapper.classes()).not.toContain('is-expand')
    expect(wrapper.emitted('menu-collapse-change')).toEqual([[true], [false]])
    expect(wrapper.emitted('node-click')).toHaveLength(1)
    expect(wrapper.emitted('node-click')?.[0][0]).toMatchObject({ id: 'home' })
    expect(wrapper.emitted('collapse-change')).toBeUndefined()

    await wrapper.find('.tiny-tree-node__content').trigger('click')

    expect(wrapper.emitted('menu-collapse-change')).toEqual([[true], [false]])
    expect(wrapper.emitted('node-click')).toHaveLength(2)
  })

  test('should preserve node expansion events when the menu is already expanded', async () => {
    const wrapper = mountTreeMenu()
    const guide = wrapper.find('.tree-node-body[title="指南"]')

    await guide.trigger('click')
    await vi.waitFor(() => expect(wrapper.find('.tiny-tree-node.is-expanded').exists()).toBe(true))
    await guide.trigger('click')
    await vi.waitFor(() => expect(wrapper.find('.tiny-tree-node.is-expanded').exists()).toBe(false))

    expect(wrapper.emitted('node-click')).toHaveLength(2)
    expect(wrapper.emitted('node-expand')).toHaveLength(1)
    expect(wrapper.emitted('node-collapse')).toHaveLength(1)
    expect(wrapper.emitted('menu-collapse-change')).toBeUndefined()
  })

  test('should preserve the side button event when both controls are enabled', async () => {
    const wrapper = mountTreeMenu({ menuCollapsible: true })
    const button = wrapper.find('.tiny-tree-menu__toggle-button')

    await button.trigger('click')

    expect(wrapper.classes()).toContain('is-collapsed')
    expect(wrapper.classes()).not.toContain('is-expand')
    expect(wrapper.emitted('collapse-change')).toEqual([[true]])
    expect(wrapper.emitted('menu-collapse-change')).toBeUndefined()

    await button.trigger('click')
    await wrapper.find('.tiny-tree-menu__expand .tiny-svg').trigger('click')

    expect(wrapper.classes()).not.toContain('is-collapsed')
    expect(wrapper.classes()).toContain('is-expand')
    expect(wrapper.emitted('collapse-change')).toEqual([[true], [false]])
    expect(wrapper.emitted('menu-collapse-change')).toEqual([[true]])
  })

  test('should preserve the selected node path when the bottom button expands the menu', async () => {
    const wrapper = mountTreeMenu()
    const tree = wrapper.vm.getTree()
    tree.setCurrentKey('installation')
    const collapseNodes = vi.spyOn(tree, 'expandAllNodes')

    await wrapper.find('.tiny-tree-menu__expand .tiny-svg').trigger('click')

    expect(collapseNodes).toHaveBeenCalledWith(false)
    expect(tree.getCurrentKey()).toBe('installation')
    expect(wrapper.find('.tiny-tree-node.is-expanded').exists()).toBe(false)

    await wrapper.find('.tiny-tree-menu__expand .tiny-svg').trigger('click')
    await vi.waitFor(() => expect(wrapper.find('.tiny-tree-node.is-expanded').exists()).toBe(true))

    expect(tree.getCurrentKey()).toBe('installation')
    expect(wrapper.find('.tiny-tree-node.is-expanded').text()).toContain('指南')
    expect(wrapper.emitted('menu-collapse-change')).toEqual([[true], [false]])
  })

  test('should hide the bottom control when show-expand is disabled', async () => {
    const wrapper = mountTreeMenu({ showExpand: false, menuCollapsible: true })

    expect(wrapper.find('.tiny-tree-menu__expand').exists()).toBe(false)

    await wrapper.find('.tiny-tree-node__content').trigger('click')
    await wrapper.find('.tiny-tree-menu__toggle-button').trigger('click')

    expect(wrapper.emitted('node-click')).toHaveLength(1)
    expect(wrapper.emitted('collapse-change')).toEqual([[true]])
    expect(wrapper.emitted('menu-collapse-change')).toBeUndefined()
  })

  test('should emit bottom collapse changes with an empty menu', async () => {
    const wrapper = mountTreeMenu({ data: [] })

    await wrapper.find('.tiny-tree-menu__expand .tiny-svg').trigger('click')
    await wrapper.find('.tiny-tree-menu__expand .tiny-svg').trigger('click')

    expect(wrapper.emitted('menu-collapse-change')).toEqual([[true], [false]])
    expect(wrapper.classes()).not.toContain('is-expand')
  })
})
