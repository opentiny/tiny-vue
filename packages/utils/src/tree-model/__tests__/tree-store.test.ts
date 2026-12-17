/**
 * TreeStore currentNodeKey 持久化单元测试
 *
 * 复现：query-builder 新增条件行先以占位项 '~' 挂载字段下拉，选中「表单名称」后
 * store.currentNode 已指向 formId，但 store.currentNodeKey 仍是挂载时的 '~'。
 * 此后 data 引用重建（新 Node 依据 store.currentNodeKey 恢复高亮），高亮被旧 key
 * 拉回占位项「------」，而不是用户选中的项。
 *
 * 修复：setCurrentNode / setCurrentNodeKey 同步持久化 currentNodeKey。
 */
import { describe, expect, it } from 'vitest'
import { TreeStore } from '..'

const makeData = () => [
  { name: '~', label: '------' },
  { name: 'activityParticipantStage', label: '活动参与阶段' },
  { name: 'formId', label: '表单名称' },
  { name: 'registrationMethod', label: '注册方式' }
]

const createStore = (currentNodeKey: any = '~') =>
  new TreeStore({ key: 'name', data: makeData(), currentNodeKey, props: { children: 'children', label: 'label' } })

describe('TreeStore currentNodeKey 持久化', () => {
  it('setCurrentNode 应同步 currentNodeKey', () => {
    const store = createStore()
    expect(store.currentNode?.data?.name).toBe('~')
    expect(store.currentNodeKey).toBe('~')

    store.setCurrentNode(store.getNode('formId'))

    expect(store.currentNode?.data?.name).toBe('formId')
    expect(store.currentNodeKey).toBe('formId')
  })

  it('setCurrentNodeKey 应同步 currentNodeKey，置空时清除', () => {
    const store = createStore()

    store.setCurrentNodeKey('formId')
    expect(store.currentNodeKey).toBe('formId')

    store.setCurrentNodeKey(null)
    expect(store.currentNode).toBeNull()
    expect(store.currentNodeKey).toBeNull()
  })

  it('data 引用重建后，高亮应恢复到最近选中的节点而非挂载时的旧 key', () => {
    // 挂载时占位项为当前节点（对应新增条件行的初始状态）
    const store = createStore('~')

    // 用户选中「表单名称」（对应 handleClick / select 的 setCurrentKey 路径）
    store.setCurrentNodeKey('formId')
    expect(store.currentNode?.data?.name).toBe('formId')

    // data 引用重建：所有 Node 重新创建，新 Node 按 store.currentNodeKey 恢复高亮
    store.setData(makeData())

    expect(store.currentNode?.data?.name).toBe('formId')
    // 当前节点必须是重建后的新节点，而不是旧的游离节点
    expect(store.currentNode).toBe(store.getNode('formId'))
    expect(store.currentNode?.isCurrent).toBe(true)
    // 占位项不应再带高亮
    expect(store.getNode('~')?.isCurrent).toBe(false)
  })

  it('目标节点尚未创建时，setCurrentNodeKey 应保留请求的 key，数据晚到后恢复高亮', () => {
    // 空数据挂载：formId 节点尚不存在
    const store = new TreeStore({
      key: 'name',
      data: [],
      props: { children: 'children', label: 'label' }
    })

    store.setCurrentNodeKey('formId')

    // 未命中节点也要保留 key，供后续 Node 构造恢复高亮
    expect(store.currentNodeKey).toBe('formId')
    expect(store.currentNode).toBeNull()

    // 数据晚到：新 Node 依据 store.currentNodeKey 选中 formId
    store.setData(makeData())

    expect(store.currentNode?.data?.name).toBe('formId')
    expect(store.currentNode).toBe(store.getNode('formId'))
    expect(store.currentNode?.isCurrent).toBe(true)
  })

  it('未命中 key 时清除旧高亮，且 null 仍立即清空 currentNodeKey', () => {
    const store = createStore('~')
    const placeholder = store.getNode('~')
    expect(placeholder?.isCurrent).toBe(true)

    // 切到尚不存在的 key：旧节点高亮应清除，key 保留等待数据
    store.setCurrentNodeKey('lateKey')
    expect(placeholder?.isCurrent).toBe(false)
    expect(store.currentNode).toBeNull()
    expect(store.currentNodeKey).toBe('lateKey')

    // null 清空行为保持不变：不保留 key，晚到数据不应恢复高亮
    store.setCurrentNodeKey(null)
    expect(store.currentNodeKey).toBeNull()

    store.setData([...makeData(), { name: 'lateKey', label: '晚到字段' }])
    expect(store.currentNode).toBeNull()
    expect(store.getNode('lateKey')?.isCurrent).toBe(false)
  })

  it('点击切换当前节点后再重建，高亮跟随最后一次点击', () => {
    const store = createStore()

    store.setCurrentNode(store.getNode('activityParticipantStage'))
    store.setCurrentNode(store.getNode('registrationMethod'))

    store.setData(makeData())

    expect(store.currentNode?.data?.name).toBe('registrationMethod')
    expect(store.currentNode).toBe(store.getNode('registrationMethod'))
  })
})
