import type { IPopconfirmRenderlessParams } from '@/types'
import { on, off } from '@opentiny/utils'

export const hide =
  ({ state, emit }: Pick<IPopconfirmRenderlessParams, 'state' | 'emit'>) =>
  () => {
    state.isLock = true
    setTimeout(() => {
      state.isLock = false
    }, 300)

    state.showPopover = false
  }

export const show =
  ({ state, props, emit }: Pick<IPopconfirmRenderlessParams, 'state' | 'props' | 'emit'>) =>
  (trigger) => {
    if ((trigger ? props.trigger !== trigger : !props.reference) || state.isLock || state.showPopover) {
      return
    }

    state.showPopover = true
  }

export const confirm =
  ({ state, api }: Pick<IPopconfirmRenderlessParams, 'state' | 'api'>) =>
  () => {
    state.showPopover = false
    api.handleEmit('confirm')
  }

export const handleEmit =
  ({ state, emit, vm }: Pick<IPopconfirmRenderlessParams, 'state' | 'emit' | 'vm'>) =>
  (type) => {
    let { events = {} } = vm

    if (events[type]) {
      events[type].call(vm, { $modal: vm, type })
    } else {
      emit(type, state)
    }
  }

export const handleDocumentClick =
  ({ vm, api }: Pick<IPopconfirmRenderlessParams, 'api' | 'vm'>) =>
  (event) => {
    if (vm.$refs.popover.handleDocumentClick(event)) {
      api.hide()
    }
  }

export const createHoverClose = ({ state, props, api }: Pick<IPopconfirmRenderlessParams, 'state' | 'props' | 'api'>) => {
  let hoverCloseTimer: ReturnType<typeof setTimeout> | undefined
  let popperElement: HTMLElement | undefined

  const cancelHoverClose = () => clearTimeout(hoverCloseTimer)
  const onHoverLeave = () => {
    if (props.trigger !== 'hover' || !state.showPopover) {
      return
    }
    cancelHoverClose()
    hoverCloseTimer = setTimeout(() => {
      if (props.trigger === 'hover') {
        state.showPopover = false
      }
    }, 200)
  }
  const unbindPopperHover = () => {
    if (popperElement) {
      off(popperElement, 'mouseenter', cancelHoverClose)
      off(popperElement, 'mouseleave', onHoverLeave)
    }
  }
  const onPopperCreated = ({ popperElm }: { popperElm: HTMLElement }) => {
    if (popperElement === popperElm) {
      return
    }
    unbindPopperHover()
    popperElement = popperElm
    on(popperElement, 'mouseenter', cancelHoverClose)
    on(popperElement, 'mouseleave', onHoverLeave)
  }

  const onReferenceEnter = () => {
    cancelHoverClose()
    api.show('hover')
  }

  return { onReferenceEnter, onHoverLeave, onPopperCreated, cancelHoverClose, unbindPopperHover }
}
