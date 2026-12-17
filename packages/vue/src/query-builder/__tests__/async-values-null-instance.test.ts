import { describe, expect, test } from 'vitest'
import { hooks } from '@opentiny/vue-common'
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

  test('无当前实例时不复用其他组件的状态（多实例不串状态）', () => {
    // 组件 A 渲染并记录了自己的状态后，组件 B 在无实例的预求值阶段取状态：
    // 传入 B 自己的 context 查不到记录，应退化为初始值 + 空 dispatch，而不是拿到 A 的状态。
    const contextA = {}
    const contextB = {}

    // 模拟 A 真实渲染：getCurrentInstance 返回 A（uid 存在即可推进模拟 Hook）
    const instanceA = { uid: 9001, proxy: {}, update: () => {} }
    const original = hooks.getCurrentInstance
    hooks.getCurrentInstance = () => instanceA
    try {
      useState({ from: 'A' }, contextA)
    } finally {
      hooks.getCurrentInstance = original
    }

    // 预求值阶段（无实例），B 按自己的归属取状态
    const [stateB, dispatchB] = useState({ from: 'B' }, contextB)
    expect(stateB).toEqual({ from: 'B' })
    expect(() => dispatchB({ from: 'B2' })).not.toThrow()

    // 不传 context 时同样退化为初始值，绝不借用最后渲染组件的 Fiber
    const [stateNoCtx] = useState({ from: 'none' })
    expect(stateNoCtx).toEqual({ from: 'none' })
  })
})
