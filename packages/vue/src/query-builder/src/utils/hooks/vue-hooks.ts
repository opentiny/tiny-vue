import { hooks, isVue2 } from '@opentiny/vue-common'

export const useContext = (inject: any) => {
  return inject
}

export const useMemo = (fn: any) => hooks.computed(fn)?.value

export const useCallback = (fn: any) => fn

export const useRef = function (refName, context) {
  const vm = context || this

  return {
    current: vm?.$refs[refName]
  }
}

export const createContext = (value: any) => value

export const ChangeEvent = {}

export const forwardRef = (value: any) => value

// ----------------------------------------------------------------------
// useLayoutEffect 的标记
const HookLayout = /*    */ 0b010
// useEffect 的标记
const HookPassive = /*   */ 0b100

// 当前的渲染的 Fiber 节点，对应 Vue 中则是当前渲染的组件函数的实例
let currentlyRenderingFiber: any = null
// 当前正在工作的 Hook 节点
let workInProgressHook: any = null
// 前一个 Hook
let currentHook: any = null

// 启动一个 Fiber 协调的任务
function scheduleUpdateOnFiber(wip: any) {
  // 保存老 Fiber
  currentlyRenderingFiber.alternate = { ...currentlyRenderingFiber }
  renderHooks(wip)
  currentlyRenderingFiber.update()
}

// 初始化 Hooks 的相关设置
function renderHooks(wip: any) {
  currentlyRenderingFiber = wip
  currentlyRenderingFiber.memorizedState = null
  workInProgressHook = null
}

// Hooks 设置
function updateWorkInProgressHook() {
  let instance = hooks.getCurrentInstance() as any

  // Vue 3 会在微任务（refreshComputed）中预求值 computed，此时并不处于组件渲染阶段，
  // hooks.getCurrentInstance() 返回 null。继续推进模拟 Hook 会读取 instance.uid 抛 TypeError，
  // 导致 computed 所在的组件更新被中断（表现为字段选项晚到后界面不刷新）。
  // 返回 null 由调用方安全跳过：预求值阶段既不读取也不写入 Fiber 状态，更不产生副作用。
  if (!instance) return null

  if (isVue2) {
    instance = instance.proxy
  }

  if (!currentlyRenderingFiber || currentlyRenderingFiber.uid !== instance.uid) {
    renderHooks(instance)
  }
  // alternate 是老的 Fiber 属性
  const current = currentlyRenderingFiber.alternate
  let hook
  // 存在老的则是更新节点
  if (current) {
    currentlyRenderingFiber.memorizedState = current.memorizedState
    if (workInProgressHook) {
      // 不是头节点
      hook = workInProgressHook = workInProgressHook.next
      currentHook = currentHook.next
    } else {
      // 头节点
      hook = workInProgressHook = current.memorizedState
      currentHook = current.memorizedState
    }
  } else {
    // 初始化
    currentHook = null
    hook = {
      memorizedState: null,
      next: null
    }

    if (workInProgressHook) {
      // 不是头节点
      workInProgressHook = workInProgressHook.next = hook
    } else {
      // 头节点
      workInProgressHook = currentlyRenderingFiber.memorizedState = hook
    }
  }

  return hook
}

export function useState(initalState: any) {
  return useReducer(null, initalState)
}

export function useReducer(reducer: any, initalState: any) {
  // 获取 Hook
  const hook = updateWorkInProgressHook()

  // 预求值阶段（没有当前实例）无法推进模拟 Hook，只读复用最近一次渲染的 Fiber 头节点。
  // useState/useReducer 是链上首个 Hook，其 memorizedState 即状态本身，
  // 这样 state 与 dispatch 的语义保持完整，不污染真实渲染的 Hook 游标。
  if (!hook) {
    return getPreEvaluatedReducerState(reducer, initalState)
  }

  if (!currentlyRenderingFiber.alternate) {
    hook.memorizedState = initalState
  }
  // 通过 bind 方法进行缓存当前的组件函数的 Fiber 节点，Vue3 中则是函数组件的实例对象
  const dispatch = dispatchReducerAction.bind(null, currentlyRenderingFiber, hook, reducer)

  return [hook.memorizedState, dispatch]
}

function getPreEvaluatedReducerState(reducer: any, initalState: any) {
  const fiber = currentlyRenderingFiber
  // dispatch 之后 renderHooks 会把 fiber.memorizedState 置空，此时状态保存在 alternate 快照里，
  // 真实渲染恢复的也是同一个 hook 对象，因此两者都要兜底。
  const hook = fiber?.memorizedState || fiber?.alternate?.memorizedState

  if (!fiber || !hook) {
    return [initalState, () => {}]
  }

  return [hook.memorizedState, dispatchReducerAction.bind(null, fiber, hook, reducer)]
}

function dispatchReducerAction(fiber: any, hook: any, reducer: any, action: any) {
  hook.memorizedState = reducer ? reducer(hook.memorizedState, action) : action
  // 调用 dispatch 的时候重新执行函数组件的渲染
  scheduleUpdateOnFiber(fiber)
}

function updateEffectImp(hookFlags: any, create: any, deps: any) {
  // 获取 Hook
  const hook = updateWorkInProgressHook()

  // 预求值阶段（没有当前实例）直接跳过：既不推进 Hook 游标，也不触发副作用，
  // 避免 effect 在真实渲染之外被重复执行（如 onQueryChange 重复回调）。
  if (!hook) return

  // 如果存在老 Hook 则进行对比
  if (currentHook) {
    const prevEffect = currentHook.memorizedState
    if (deps) {
      const prevDeps = prevEffect.deps
      if (areHookInputsEqual(deps, prevDeps)) {
        return
      }
    }
  }
  const effect = { hookFlags, create, deps }
  hook.memorizedState = effect

  invokeHooks(hookFlags, hook)
}

export function useEffect(create: any, deps: any) {
  return updateEffectImp(HookPassive, create, deps)
}

export function useLayoutEffect(create: any, deps: any) {
  return updateEffectImp(HookLayout, create, deps)
}

// 比较前后两个依赖是否发生变化
function areHookInputsEqual(nextDeps: any, prevDeps: any) {
  if (prevDeps === null) {
    return false
  }

  for (let i = 0; i < prevDeps.length && i < nextDeps.length; i++) {
    if (Object.is(nextDeps[i], prevDeps[i])) {
      continue
    }
    return false
  }
  return true
}

// 调用 Hooks
function invokeHooks(hookFlags: any, hook: any) {
  if (hookFlags & HookPassive) {
    postMessage(hook.memorizedState.create)
  } else if (hookFlags & HookLayout) {
    hooks.watchEffect(hook.memorizedState.create, { flush: 'post' })
  }
}

// 通过 MessageChannel 创建一个宏任务
const postMessage = (create: any) => {
  const { port1, port2 } = new MessageChannel()
  port1.onmessage = () => {
    create()
  }
  port2.postMessage(null)
}
