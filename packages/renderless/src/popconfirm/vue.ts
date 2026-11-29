import type {
  IPopconfirmApi,
  IPopconfirmProps,
  IPopconfirmRenderlessParamUtils,
  ISharedRenderlessParamHooks
} from '@/types'
import { on, off } from '@opentiny/utils'
import { show, hide, confirm, handleEmit, handleDocumentClick } from './index'

export const api = [
  'state',
  'show',
  'hide',
  'confirm',
  'handleEmit',
  'onReferenceEnter',
  'onHoverLeave',
  'onPopperCreated'
]

export const renderless = (
  props: IPopconfirmProps,
  { computed, reactive, onMounted, onBeforeUnmount }: ISharedRenderlessParamHooks,
  { emit, constants, designConfig, vm }: IPopconfirmRenderlessParamUtils
): IPopconfirmApi => {
  const api = {} as IPopconfirmApi
  let hoverCloseTimer: ReturnType<typeof setTimeout> | undefined
  let popperElement: HTMLElement | undefined
  const designIcon = designConfig?.icons?.[props.type as string]
  const state = reactive({
    isLock: false,
    showPopover: false,
    getIcon: computed(() =>
      typeof props.type === 'object' ? props.type : designIcon || constants.ICON_MAP[props.type as string]
    )
  })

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

  Object.assign(api, {
    state,
    show: show({ state, emit, props }),
    hide: hide({ state, emit }),
    confirm: confirm({ state, api }),
    handleEmit: handleEmit({ state, emit, vm }),
    handleDocumentClick: handleDocumentClick({ api, vm }),
    onReferenceEnter: () => {
      cancelHoverClose()
      api.show('hover')
    },
    onHoverLeave,
    onPopperCreated
  })

  onMounted(() => {
    props.closeOnClickOutside && on(document, 'click', api.handleDocumentClick)
  })
  onBeforeUnmount(() => {
    cancelHoverClose()
    unbindPopperHover()
    props.closeOnClickOutside && off(document, 'click', api.handleDocumentClick)
  })

  return api
}
