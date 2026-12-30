import { test, expect } from '@playwright/test'

test('底部按钮切换菜单折叠状态', async ({ page }) => {
  page.on('pageerror', (exception) => expect(exception).toBeNull())
  await page.goto('tree-menu#show-expand')

  const wrap = page.locator('#show-expand')
  const treeMenu = wrap.locator('.tiny-tree-menu')
  const guideIcon = treeMenu.getByTitle('指南', { exact: true }).locator('.tree-node-name .tiny-svg')
  const expandButton = treeMenu.locator('.tiny-tree-menu__expand .tiny-svg')
  const collapseState = wrap.locator('.collapse-state')

  await expect(guideIcon).toBeVisible()
  await expect(expandButton).toBeVisible()
  await expect(treeMenu).not.toHaveClass(/is-expand/)
  await expect(collapseState).toHaveText('菜单折叠状态：false')

  // 点击收起
  await expandButton.click()
  await expect(guideIcon).toBeVisible()
  await expect(treeMenu).toHaveClass(/is-expand/)
  await expect(collapseState).toHaveText('菜单折叠状态：true')
  await expect(expandButton).toBeVisible()

  // 点击展开
  await expandButton.click()
  await expect(guideIcon).toBeVisible()
  await expect(treeMenu).not.toHaveClass(/is-expand/)
  await expect(collapseState).toHaveText('菜单折叠状态：false')
  await expect(expandButton).toBeVisible()
})

test('折叠后点击节点更新菜单折叠状态', async ({ page }) => {
  page.on('pageerror', (exception) => expect(exception).toBeNull())
  await page.goto('tree-menu#show-expand')

  const wrap = page.locator('#show-expand')
  const treeMenu = wrap.locator('.tiny-tree-menu')
  const collapseState = wrap.locator('.collapse-state')

  await treeMenu.locator('.tiny-tree-menu__expand .tiny-svg').click()
  await expect(treeMenu).toHaveClass(/is-expand/)
  await expect(collapseState).toHaveText('菜单折叠状态：true')

  await treeMenu.getByTitle('首页', { exact: true }).locator('.tree-node-name .tiny-svg').click()
  await expect(treeMenu).not.toHaveClass(/is-expand/)
  await expect(collapseState).toHaveText('菜单折叠状态：false')
})

test('自定义节点图标', async ({ page }) => {
  page.on('pageerror', (exception) => expect(exception).toBeNull())
  await page.goto('tree-menu#show-expand')

  const wrap = page.locator('#show-expand')
  const treeMenu = wrap.locator('.tiny-tree-menu')
  await expect(treeMenu.getByTitle('指南', { exact: true }).locator('.tree-node-name .tiny-svg')).toBeVisible()
  await expect(treeMenu.getByTitle('首页', { exact: true }).locator('.tree-node-name .tiny-svg')).toBeVisible()
})
