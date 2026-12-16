import { describe, expect, test } from 'vitest'
import { useState, useEffect } from '../src/utils/hooks/vue-hooks'
import { useDeprecatedProps } from '../src/utils/hooks/useDeprecatedProps'

/**
 * 复现：字段选项晚到（异步替换 fieldData.values）后 Rule 组件不更新，并抛出
 * `TypeError: Cannot read properties of null (reading 'uid')`。
 *
 * 根因：useRule / useRuleGroup / useValueEditor 是在 computed 中调用的，而 Vue 3 会在
 * 微任务（refreshComputed）中预求值 computed，此时 hooks.getCurrentInstance() 返回 null。
 * useDeprecatedProps 里的 useEffect 会推进模拟 Hook，updateWorkInProgressHook 读取
 * instance.uid 抛 TypeError，中断组件更新。
 *
 * 修复：
 *  1. useDeprecatedProps 中 `__RQB_DEV__` 恒为 false，短路其 useEffect 调用；
 *  2. updateWorkInProgressHook 对 instance 判空，调用方（useReducer / effect）安全跳过。
 */
describe('模拟 Hook 在无当前实例（computed 预求值）时的保护', () => {
  test('useDeprecatedProps 不再推进模拟 Hook', () => {
    expect(() => useDeprecatedProps('rule', true)).not.toThrow()
    expect(() => useDeprecatedProps('ruleGroup', false)).not.toThrow()
  })

  test('useEffect 在无当前实例时不抛错且不执行副作用', () => {
    let called = false

    expect(() =>
      useEffect(() => {
        called = true
      }, [])
    ).not.toThrow()

    expect(called).toBe(false)
  })

  test('useState 在无当前实例时返回可用的 [state, dispatch]', () => {
    let result: any

    expect(() => {
      result = useState({ combinator: 'and' })
    }).not.toThrow()

    expect(Array.isArray(result)).toBe(true)
    expect(result[0]).toEqual({ combinator: 'and' })
    expect(() => result[1]({ combinator: 'or' })).not.toThrow()
  })
})
