import type { IMindMapProps, ISharedRenderlessParamHooks, ISharedRenderlessParamUtils } from '@/types'
import { importData, initEvent } from '.'

interface IMindElixir {
  init: (data: unknown) => void
}

type IMindElixirConstructor = (new (options: Record<string, unknown>) => IMindElixir) & {
  ['new']: (topic: string) => unknown
}

export const api = []
export const renderless = (
  props: IMindMapProps,
  { onMounted, onUnmounted, watch }: ISharedRenderlessParamHooks,
  { emit, vm }: ISharedRenderlessParamUtils,
  { loadMindElixir }: { loadMindElixir: () => Promise<IMindElixirConstructor> }
) => {
  const api: Record<string, any> = {}
  let destoryListener: (() => void) | null = null
  let disposed = false
  let render: IMindElixir | null = null
  let MindElixir: IMindElixirConstructor | null = null
  let lastSyncedSnapshot: string | null = null

  const getModelSnapshot = () => JSON.stringify(props.modelValue ?? null)

  const syncModelValue = () => {
    if (!render || !MindElixir) {
      return
    }

    const snapshot = getModelSnapshot()

    if (snapshot === lastSyncedSnapshot) {
      return
    }

    lastSyncedSnapshot = snapshot

    if (props.modelValue) {
      emit('beforeImport', { render, data: props.modelValue })
      importData(render, props.modelValue)
      emit('afterImport', { render, data: props.modelValue })
    } else {
      render.init(MindElixir.new('root'))
    }
  }

  // watch 必须在 setup 同步注册。Vue2 在 await 之后会丢失当前实例，watcher 会绑到兜底 VM 上。
  watch(() => props.modelValue, syncModelValue, { deep: true })

  onMounted(async () => {
    MindElixir = await loadMindElixir()

    if (disposed || !MindElixir) {
      return
    }

    render = new MindElixir({
      contextMenu: false,
      toolBar: false,
      nodeMenu: false,
      ...(props.options ?? {}),
      el: vm.$refs.mindmap
    })
    destoryListener = initEvent(render, emit)
    emit('create', render)
    syncModelValue()
  })
  onUnmounted(() => {
    disposed = true
    destoryListener?.()
  })
  return api
}
