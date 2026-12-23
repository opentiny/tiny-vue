import { mountPcMode } from '@opentiny-internal/vue-test-utils'
import { afterEach, describe, expect, test } from 'vitest'
import DatePanel from '@opentiny/vue-date-panel'
import { ptBR, use, zhCN } from '@opentiny/vue-locale'
import { nextTick } from 'vue'

describe('PC Mode', () => {
  const mount = mountPcMode

  test('value & format', async () => {
    let value = '2025-01-14'
    let format = 'yyyy-MM-dd'
    const wrapper = mount(() => <DatePanel v-model={value} format={format}></DatePanel>)

    await nextTick()
    expect(wrapper.find('.tiny-picker-panel').exists()).toBe(true)
  })
  describe('pt-BR locale', () => {
    afterEach(() => {
      use(zhCN)
    })

    test('shows a different label for July and October', async () => {
      use(ptBR)
      const monthLabel = async (value: string) => {
        const wrapper = mount(() => <DatePanel v-model={value} format="yyyy-MM-dd"></DatePanel>)
        await nextTick()
        return wrapper.findAll('.tiny-date-picker__header-label').map((label) => label.text())
      }

      expect(await monthLabel('2025-07-14')).toContain('Jul')
      expect(await monthLabel('2025-10-14')).toContain('Out')
    })
  })
})
