<template>
  <div ref="mindmap" class="tiny-mind-map"></div>
</template>

<script lang="ts">
import { renderless, api } from '@opentiny/vue-renderless/mind-map/vue'
import { props, setup, defineComponent } from '@opentiny/vue-common'

// mind-elixir 3.x 初始化时读取最后一个 script 的 data-injectcss，jsdom 无 script 时会抛错
const loadMindElixir = async () => {
  if (typeof document !== 'undefined' && document.getElementsByTagName('script').length === 0) {
    document.head.appendChild(document.createElement('script'))
  }

  const mindElixirModule = await import('mind-elixir')

  return mindElixirModule.default ?? mindElixirModule
}

export default defineComponent({
  emits: [
    'update:modelValue',
    'operation',
    'selectNode',
    'selectNewNode',
    'selectNodes',
    'unselectNode',
    'unselectNodes',
    'expandNode',
    'beforeImport',
    'afterImport',
    'create'
  ],
  props: [...props, 'modelValue', 'options'],
  setup(props, context) {
    return setup({ props, context, renderless, api, mono: false, extendOptions: { loadMindElixir } })
  }
})
</script>
