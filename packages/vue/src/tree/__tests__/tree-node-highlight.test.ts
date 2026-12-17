import { mountPcMode } from '@opentiny-internal/vue-test-utils'
import { nextTick } from 'vue'
import { describe, expect, test, vi } from 'vitest'
import Tree from '@opentiny/vue-tree'
import TreeNode from '../src/tree-node.vue'

/**
 * 复现：tree 数据（引用）重建后，字段下拉（select render-type="tree"）的高亮项落到最后一项。
 *
 * 根因：tree-node 对 props.node.checked / indeterminate / expanded 这类布尔值监听加了
 * `{ deep: true }`。props.node 重建时布尔值并未变化（false → false），deep 会强制触发回调，
 * 每个节点依次执行 watchChecked → handleSelectChange → store.setCurrentNode(props.node)，
 * 最终 currentNode 被最后一项覆盖。
 *
 * 修复：去掉布尔值监听上多余的 `{ deep: true }`。真实的状态变化仍然正常触发，
 * 仅消除布尔值未变化时的误触发。
 */
const makeData = () => [
  { name: 'activityParticipantStage', label: '活动参与阶段' },
  { name: 'formId', label: '表单名称' },
  { name: 'registrationMethod', label: '注册方式' }
]

const mountTree = (extra: Record<string, any> = {}) =>
  mountPcMode(Tree, { props: { data: makeData(), nodeKey: 'name', showCheckbox: true, ...extra } })

describe('tree-node 布尔值监听', () => {
  test('数据引用重建（checked 未变化）不会误触发并抢占当前节点', async () => {
    const wrapper = mountTree()
    const store = (wrapper.vm as any).state.store
    const spy = vi.spyOn(store, 'setCurrentNode')

    // 引用重建：store.setData 重建所有 Node，组件复用后 props.node 被替换
    await wrapper.setProps({ data: makeData() })
    await nextTick()
    await nextTick()

    // 布尔值没有变化，不应有任何节点抢占 currentNode
    expect(spy).not.toHaveBeenCalled()
  })

  test('重建后当前节点仍是选中的 formId，且只有它带 is-current', async () => {
    // 初始化 currentNodeKey 为 formId，模拟字段下拉已选中「表单名称」
    const wrapper = mountTree({ currentNodeKey: 'formId' })
    const store = (wrapper.vm as any).state.store

    expect(store.currentNode?.data?.name).toBe('formId')

    // 引用重建：store.setData 重建所有 Node，新 formId 节点应按 currentNodeKey 恢复为当前节点
    await wrapper.setProps({ data: makeData() })
    await nextTick()
    await nextTick()

    // currentNode 应指向重建后的 formId 节点（而非旧的游离节点，也非最后一项）
    expect(store.currentNode?.data?.name).toBe('formId')
    expect(store.currentNode).toBe(store.getNode('formId'))

    // 渲染层面：有且仅有「表单名称」带 is-current
    const highlighted = wrapper.findAll('.tiny-tree-node.is-current')
    expect(highlighted.length).toBe(1)
    expect(highlighted[0].text().trim()).toBe('表单名称')
  })

  test('checked 真正发生变化时仍然触发', async () => {
    const wrapper = mountTree()
    const store = (wrapper.vm as any).state.store
    const spy = vi.spyOn(store, 'setCurrentNode')

    const node = wrapper.findAllComponents(TreeNode)[1]
    node.vm.node.setChecked(true, false)
    await nextTick()

    expect(spy).toHaveBeenCalled()
  })

  test('挂载后 currentNodeKey 变化时高亮跟随（新增行先挂占位再选值场景）', async () => {
    // 模拟 query-builder 新增条件行：先以首项（占位）挂载，随后选中 formId
    const wrapper = mountTree({ currentNodeKey: 'activityParticipantStage' })
    const store = (wrapper.vm as any).state.store
    expect(store.currentNode?.data?.name).toBe('activityParticipantStage')

    await wrapper.setProps({ currentNodeKey: 'formId' })
    await nextTick()

    expect(store.currentNode?.data?.name).toBe('formId')
    const highlighted = wrapper.findAll('.tiny-tree-node.is-current')
    expect(highlighted.length).toBe(1)
    expect(highlighted[0].text().trim()).toBe('表单名称')

    // 再叠加 data 引用重建：高亮仍应保持在 formId（currentNodeKey 已持久化）
    await wrapper.setProps({ data: makeData() })
    await nextTick()
    await nextTick()

    expect(store.currentNode?.data?.name).toBe('formId')
    expect(store.currentNode).toBe(store.getNode('formId'))
    const highlighted2 = wrapper.findAll('.tiny-tree-node.is-current')
    expect(highlighted2.length).toBe(1)
    expect(highlighted2[0].text().trim()).toBe('表单名称')
  })
})
