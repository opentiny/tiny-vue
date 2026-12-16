import type { ValueEditorProps } from '../ts'
import { produce } from '../utils/hooks/immer'
import { useCallback, useMemo } from '../utils/hooks/vue-hooks'
import { getFirstOption, joinWith, parseNumber, toArray } from '../utils'

export type UseValueEditorParams = Pick<
  ValueEditorProps,
  | 'handleOnChange'
  | 'inputType'
  | 'operator'
  | 'value'
  | 'listsAsArrays'
  | 'type'
  | 'values'
  | 'parseNumbers'
  | 'skipHook'
>

/**
 * This trims the value if all of the following are true:
 *  - `inputType` is "number"
 *  - `operator` is _not_ one of ("between", "notBetween", "in", "notIn")
 *  - `value` is an array _or_ the value is a string containing a comma
 *
 * For example, consider the following rule:
 *
 * `{ field: "f1", operator: "between", value: "12,14" }`
 *
 * If its operator changes to "=", the value will be reset to "12" since
 * the "number" input type can't handle arrays or strings with commas.
 *
 * Returns the trimmed value, or `null` when no trimming is needed.
 *
 * 注意：这里原先是一段 useEffect 副作用，现已改为纯函数，由 ValueEditor.vue 的 watch 触发。
 * 原因是 useValueEditor 是在 computed 中调用的，而 Vue 3 会在微任务（refreshComputed）里
 * 预求值 computed，此时 hooks.getCurrentInstance() 返回 null，useEffect 推进模拟 Hook 时会
 * 读取 instance.uid 抛 TypeError，导致组件更新被中断（字段选项晚到后界面不刷新）。
 */
export const getTrimmedNumberValue = ({
  inputType,
  operator,
  value,
  skipHook
}: Pick<UseValueEditorParams, 'inputType' | 'operator' | 'value' | 'skipHook'>): any => {
  if (skipHook) return null

  if (
    inputType === 'number' &&
    !['between', 'notBetween', 'in', 'notIn'].includes(operator as string) &&
    ((typeof value === 'string' && value.includes(',')) || Array.isArray(value))
  ) {
    return toArray(value)[0] ?? ''
  }

  return null
}

/**
 * Returns the value as an array and a change handler for series of editors.
 */
export const useValueEditor = ({
  handleOnChange,
  operator,
  value,
  listsAsArrays,
  parseNumbers,
  values
}: UseValueEditorParams) => {
  const valueAsArray = useMemo(() => toArray(value), [value])

  const multiValueHandler = useCallback(
    (v: string, i: number) => {
      const val = produce(valueAsArray, (va) => {
        va[i] = parseNumber(v, { parseNumbers })
        // Enforce an array length of (at least) two for "between"/"notBetween"
        if (i === 0 && (operator === 'between' || operator === 'notBetween') && !va[1]) {
          va[1] = getFirstOption(values)
        }
      })
      handleOnChange(listsAsArrays ? val : joinWith(val, ','))
    },
    [handleOnChange, listsAsArrays, operator, parseNumbers, valueAsArray, values]
  )

  return {
    /**
     * Array of values for when the main value represents a list, e.g. when operator
     * is "between" or "in".
     */
    valueAsArray,
    /**
     * A handler for a series of editors, e.g. when operator is "between".
     * @param {string} val The new value for the editor
     * @param {number} idx The index of the editor
     */
    multiValueHandler
  }
}
