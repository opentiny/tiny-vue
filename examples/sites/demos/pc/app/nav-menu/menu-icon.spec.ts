import { test, expect } from '@playwright/test'

test('菜单图标支持各级标题和响应式渲染', async ({ page }) => {
  page.on('pageerror', (exception) => expect(exception).toBeNull())
  await page.goto('nav-menu#menu-icon')
  const preview = page.locator('#menu-icon')
  const system = preview.locator('.menu').getByRole('menuitem', { name: '系统管理', exact: true })
  const systemIcon = system.locator('.tiny-nav-menu__item-icon svg')

  await expect(systemIcon).toBeVisible()
  expect(
    await system.evaluate((element) => element.firstElementChild?.classList.contains('tiny-nav-menu__item-icon'))
  ).toBe(true)
  await expect(preview.locator('.menu').getByRole('menuitem', { name: '帮助', exact: true })).toBeVisible()
  await expect(
    preview.locator('.menu').getByRole('menuitem', { name: '帮助', exact: true }).locator('.tiny-nav-menu__item-icon')
  ).toHaveCount(0)

  const initialIcon = await systemIcon.innerHTML()
  await preview.getByRole('button', { name: '切换系统图标' }).click()
  await expect.poll(() => systemIcon.innerHTML()).not.toBe(initialIcon)

  await system.hover()
  const popMenu = preview.locator('.popmenu')
  await expect(popMenu).toBeVisible()

  for (const title of ['用户管理', '角色管理', '权限配置', '权限详情']) {
    const menuItem = popMenu.getByRole('menuitem', { name: title, exact: true })
    await expect(menuItem.locator('.tiny-nav-menu__item-icon svg')).toBeVisible()
    const itemBounds = await menuItem.locator('..').boundingBox()
    const iconBounds = await menuItem.locator('.tiny-nav-menu__item-icon').boundingBox()
    expect(iconBounds.y).toBeGreaterThanOrEqual(itemBounds.y)
    expect(iconBounds.y + iconBounds.height).toBeLessThanOrEqual(itemBounds.y + itemBounds.height)
    expect(
      await menuItem.evaluate((element) => element.firstElementChild?.classList.contains('tiny-nav-menu__item-icon'))
    ).toBe(true)
  }

  await expect(popMenu.getByRole('menuitem', { name: '操作日志', exact: true })).toBeVisible()
  await expect(
    popMenu.getByRole('menuitem', { name: '操作日志', exact: true }).locator('.tiny-nav-menu__item-icon')
  ).toHaveCount(0)
})
