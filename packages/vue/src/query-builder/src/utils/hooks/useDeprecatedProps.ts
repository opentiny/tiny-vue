import { useEffect } from './vue-hooks'
import { errorDeprecatedRuleGroupProps, errorDeprecatedRuleProps } from '../../messages'

const __RQB_DEV__ = false

let didWarnUsingDeprecatedRuleProps = false
let didWarnUsingDeprecatedRuleGroupProps = false

export const useDeprecatedProps = (type: 'rule' | 'ruleGroup', newPropPresent: boolean) => {
  // `__RQB_DEV__` 恒为 false，下面的告警逻辑是死代码。若仍调用 useEffect，会在 computed 中推进模拟 Hook，
  // 而 Vue 3 会在微任务（refreshComputed）中预求值 computed，此时 hooks.getCurrentInstance() 返回 null，
  // updateWorkInProgressHook 读取 instance.uid 会抛 TypeError 并中断组件更新（字段选项晚到后不刷新）。
  // 因此直接短路，让 useRule / useRuleGroup 恢复为纯计算函数。
  if (!__RQB_DEV__) return

  useEffect(() => {
    if (__RQB_DEV__ && type === 'rule' && !newPropPresent && !didWarnUsingDeprecatedRuleProps) {
      console.error(errorDeprecatedRuleProps)
      didWarnUsingDeprecatedRuleProps = true
    }
    if (__RQB_DEV__ && type === 'ruleGroup' && !newPropPresent && !didWarnUsingDeprecatedRuleGroupProps) {
      console.error(errorDeprecatedRuleGroupProps)
      didWarnUsingDeprecatedRuleGroupProps = true
    }
  }, [newPropPresent, type])
}
