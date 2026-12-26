import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { defineComponent, h, hooks, type VNode } from '@opentiny/vue-common'
import { iconSetting, iconUser } from '@opentiny/vue-icon'
import { mountPcMode } from '@opentiny-internal/vue-test-utils'
import NavMenu from '@opentiny/vue-nav-menu'

interface MenuItem {
  id: string
  title: string
  url?: string
  icon?: () => VNode
  children?: MenuItem[]
}

const SettingIcon = iconSetting()
const UserIcon = iconUser()
const renderIcon = () => h(SettingIcon)

const createMenuData = (): MenuItem[] => [
  {
    title: 'System',
    id: 'system',
    icon: renderIcon,
    children: [
      {
        title: 'Users',
        id: 'users',
        icon: renderIcon,
        children: [
          {
            title: 'Roles',
            id: 'roles',
            icon: renderIcon,
            children: [
              {
                title: 'Permissions',
                id: 'permissions',
                icon: renderIcon,
                children: [{ title: 'Details', id: 'details', url: '/details', icon: renderIcon }]
              }
            ]
          },
          { title: 'Logs', id: 'logs' }
        ]
      }
    ]
  },
  { title: 'Help', id: 'help' }
]

describe('menu item icons', () => {
  const wrappers: ReturnType<typeof mountPcMode>[] = []

  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      measureText: () => ({ width: 0 })
    } as unknown as CanvasRenderingContext2D)
  })
  const mountMenu = (props: Record<string, unknown> = {}) => {
    const wrapper = mountPcMode(NavMenu, { props: { data: createMenuData(), ...props } })
    wrappers.push(wrapper)
    return wrapper
  }

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    vi.restoreAllMocks()
  })

  test('should render a callback VNode with the shared adapter', () => {
    const component = defineComponent({
      render() {
        return h('span', {}, [renderIcon()])
      }
    })
    const wrapper = mountPcMode(component)
    wrappers.push(wrapper)
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  test('should render icons before main menu titles and omit empty icons', () => {
    const wrapper = mountMenu()
    const items = wrapper.findAll('.menu [role="menuitem"]')
    expect(items.at(0).find('.tiny-nav-menu__item-icon svg').exists()).toBe(true)
    expect(items.at(0).find('.tiny-nav-menu__item-icon').attributes('aria-hidden')).toBe('true')
    expect(items.at(0).element.firstElementChild.classList.contains('tiny-nav-menu__item-icon')).toBe(true)
    expect(items.at(0).text()).toBe('System')
    expect(items.at(1).find('.tiny-nav-menu__item-icon').exists()).toBe(false)
  })

  test('should render icons in every nested level', async () => {
    const wrapper = mountMenu()
    await wrapper.find('.menu [role="menuitem"]').trigger('mouseenter')
    const items = wrapper.findAll('.sub-menu [role="menuitem"]')
    expect(items.length).toBe(5)
    for (let index = 0; index < 4; index++) {
      const item = items.at(index)
      expect(item.find('.tiny-nav-menu__item-icon svg').exists()).toBe(true)
      expect(item.element.firstElementChild.classList.contains('tiny-nav-menu__item-icon')).toBe(true)
    }
    expect(items.at(4).text()).toBe('Logs')
    expect(items.at(4).find('.tiny-nav-menu__item-icon').exists()).toBe(false)
  })

  test.each(['auto', 'fixed', 'retract'])('should render overflow icons in %s mode', async (overflow) => {
    const wrapper = mountMenu({ overflow })
    await wrapper.vm.$nextTick()
    const trigger = overflow === 'auto' ? '.more' : '.more-button'
    await wrapper.find(trigger).trigger('mouseenter')
    expect(wrapper.find('.more-menu .tiny-nav-menu__item-icon svg').exists()).toBe(true)
    expect(wrapper.find('.more-menu').text()).toContain('System')
  })

  test('should update icons when callback dependencies change', async () => {
    const alternate = hooks.ref(false)
    const icon = () => h(alternate.value ? UserIcon : SettingIcon)
    const wrapper = mountMenu({ data: [{ title: 'System', icon }] })
    const before = wrapper.find('.menu .tiny-nav-menu__item-icon').html()
    alternate.value = true
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.menu .tiny-nav-menu__item-icon').html()).not.toBe(before)
  })

  test.each([false, true])('should show title tooltips when icon content overflows is %s', async (overflows) => {
    const wrapper = mountMenu({ data: [{ title: 'System management', icon: renderIcon }] })
    const item = wrapper.find('.menu [role="menuitem"]')
    Object.defineProperties(item.element, {
      clientWidth: { configurable: true, value: 128 },
      scrollWidth: { configurable: true, value: overflows ? 144 : 128 }
    })
    await item.trigger('mouseenter')
    expect(wrapper.vm.state.tooltipVisible).toBe(overflows)
    if (overflows) {
      expect(wrapper.vm.state.tooltipContent.trim()).toBe('System management')
    }
    await item.trigger('mouseleave')
    expect(wrapper.vm.state.tooltipVisible).toBe(false)
  })

  test.each([false, true])('should retain callbacks from services when asynchronous is %s', async (asynchronous) => {
    const data = createMenuData()
    const fetchMenuData = () => (asynchronous ? Promise.resolve(data) : data)
    const wrapper = mountMenu({ data: undefined, fetchMenuData, beforeSkip: () => true })
    await Promise.resolve()
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.state.data[0].icon).toBe(renderIcon)
    expect(wrapper.find('.menu .tiny-nav-menu__item-icon svg').exists()).toBe(true)
    await wrapper.find('.menu [role="menuitem"]').trigger('mouseenter')
    expect(wrapper.findAll('.sub-menu .tiny-nav-menu__item-icon').length).toBe(4)
  })

  test('should retain callbacks when transforming flat menu data', async () => {
    const data = [
      { title: 'System', id: 'system', parentId: null, icon: renderIcon },
      { title: 'Users', id: 'users', parentId: 'system', icon: renderIcon }
    ]
    const wrapper = mountMenu({ data, parentKey: 'parentId' })
    expect(wrapper.vm.state.data[0].children[0].icon).toBe(renderIcon)
    await wrapper.find('.menu [role="menuitem"]').trigger('mouseenter')
    expect(wrapper.find('.sub-menu .tiny-nav-menu__item-icon svg').exists()).toBe(true)
  })

  test('should select deep items through their icons and honor before-skip', async () => {
    const beforeSkip = vi.fn(() => false)
    const wrapper = mountMenu({ beforeSkip, defaultActive: 'system' })
    await wrapper.find('.menu [role="menuitem"]').trigger('mouseenter')
    await wrapper.find('.menu [role="menuitem"]').trigger('mouseleave')
    const detail = wrapper.findAll('.sub-menu [role="menuitem"]').at(3)
    await detail.find('.tiny-nav-menu__item-icon svg').trigger('click')
    expect(beforeSkip).toHaveBeenCalledWith(expect.objectContaining({ title: 'Details' }))
    expect(wrapper.vm.state.defaultActiveId).toBe('system')
    beforeSkip.mockReturnValue(true)
    await detail.find('.tiny-nav-menu__item-icon svg').trigger('click')
    expect(wrapper.vm.state.defaultActiveId).toBe('details')
    expect(detail.classes()).toContain('selected')
    expect(wrapper.find('.menu [role="menuitem"]').classes()).toContain('selected')
  })

  test('should identify deeply selected descendants in main and overflow menus', async () => {
    const wrapper = mountMenu({ defaultActive: 'details' })
    expect(wrapper.find('.menu [role="menuitem"]').classes()).toContain('selected')
    await wrapper.vm.$nextTick()
    await wrapper.find('.more').trigger('mouseenter')
    expect(wrapper.find('.more-menu li').classes()).toContain('selected')
    expect(wrapper.find('.more').classes()).toContain('selected')
  })

  test('should keep deep item selection separate from its siblings without IDs', async () => {
    const data = [
      {
        title: 'System',
        icon: renderIcon,
        children: [
          {
            title: 'Users',
            icon: renderIcon,
            children: [
              {
                title: 'Roles',
                children: [
                  { title: 'Permissions', icon: renderIcon },
                  { title: 'Logs', icon: renderIcon }
                ]
              }
            ]
          }
        ]
      }
    ]
    const wrapper = mountMenu({ data })
    await wrapper.find('.menu [role="menuitem"]').trigger('mouseenter')
    await wrapper.find('.menu [role="menuitem"]').trigger('mouseleave')
    const items = wrapper.findAll('.sub-menu [role="menuitem"]')
    await items.at(2).find('.tiny-nav-menu__item-icon').trigger('click')
    expect(items.at(2).classes()).toContain('selected')
    expect(items.at(3).classes()).not.toContain('selected')
    await items.at(3).find('.tiny-nav-menu__item-icon').trigger('click')
    expect(items.at(2).classes()).not.toContain('selected')
    expect(items.at(3).classes()).toContain('selected')
  })

  test('should keep the overflow parent selected after a deep item click', async () => {
    const data = [
      {
        title: 'System',
        id: 'system',
        children: [
          { title: 'Users', children: [{ title: 'Roles', children: [{ title: 'Details', icon: renderIcon }] }] }
        ]
      }
    ]
    const wrapper = mountMenu({ data, overflow: 'fixed' })
    await wrapper.find('.more-button').trigger('mouseenter')
    await wrapper.find('.more-menu li').trigger('mouseenter')
    const detail = wrapper.findAll('.sub-menu [role="menuitem"]').at(-1)
    await detail.find('.tiny-nav-menu__item-icon').trigger('click')
    expect(wrapper.find('.more-menu li').classes()).toContain('active')
    expect(detail.classes()).toContain('selected')
  })

  test('should keep menu items without icons usable', async () => {
    const wrapper = mountMenu({ data: [{ title: 'Plain', id: 'plain', children: [{ title: 'Child' }] }] })
    expect(wrapper.findAll('.tiny-nav-menu__item-icon').length).toBe(0)
    await wrapper.find('.menu [role="menuitem"]').trigger('mouseenter')
    expect(wrapper.find('.sub-menu').text()).toContain('Child')
    expect(wrapper.findAll('.tiny-nav-menu__item-icon').length).toBe(0)
  })
})
