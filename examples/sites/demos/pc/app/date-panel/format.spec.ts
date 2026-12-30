import { test, expect } from '@playwright/test'

test('[DatePanel] 测试格式化', async ({ page }) => {
  page.on('pageerror', (exception) => expect(exception).toBeNull())
  await page.goto('date-panel#format')
  // datePanel
  const datePanel = page.locator('#format .tiny-date-picker')
  await datePanel.getByRole('cell', { name: '23', exact: true }).click()
  await expect(page.locator('.value')).toHaveText('2025/01/23')
  await expect(datePanel.locator('.tiny-date-table td.current')).toHaveText('23')

  // dateRange
  await page.locator('#format').getByText('28').nth(1).click()
  await page.locator('#format').getByText('12', { exact: true }).nth(2).click()
  await expect(page.locator('.value1')).toHaveText('[ "2025/01/28", "2025/02/12" ]')

  // monthRange
  await page.locator('#format').getByText('3 月').first().click()
  await page.locator('#format').getByText('5 月').nth(1).click()
  await expect(page.locator('.value2')).toHaveText('[ "2024/03", "2025/05" ]')
})
