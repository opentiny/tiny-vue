/**
 * Copyright (c) 2022 - present TinyVue Authors.
 * Copyright (c) 2022 - present Huawei Cloud Computing Technologies Co., Ltd.
 *
 * Use of this source code is governed by an MIT-style license.
 *
 * THE OPEN SOURCE SOFTWARE IN THIS PRODUCT IS DISTRIBUTED IN THE HOPE THAT IT WILL BE USEFUL,
 * BUT WITHOUT ANY WARRANTY, WITHOUT EVEN THE IMPLIED WARRANTY OF MERCHANTABILITY OR FITNESS FOR
 * A PARTICULAR PURPOSE. SEE THE APPLICABLE LICENSES FOR MORE DETAILS.
 *
 */

import { debounce, isNull } from '@opentiny/utils'
import {
  computedShowEmptyText,
  closeMenu,
  setChildren,
  getChildren,
  computedTreeItemArray,
  computedIsEmpty,
  watchDefaultCheckedKeys,
  watchDefaultExpandedKeys,
  watchData,
  watchCheckboxItems,
  watchCheckStrictly,
  created,
  mounted,
  updated,
  filter,
  getNode,
  remove,
  append,
  getNodeKey,
  getNodePath,
  getHalfCheckedNodes,
  getHalfCheckedKeys,
  getCheckedNodes,
  getCheckedKeys,
  getCurrentNode,
  getCurrentKey,
  setCheckedNodes,
  setCheckedKeys,
  setChecked,
  setCurrentNode,
  setCurrentKey,
  insertBefore,
  insertAfter,
  handleNodeExpand,
  updateKeyChildren,
  initTabIndex,
  handleKeydown,
  setCurrentRadio,
  expandAllNodes,
  dragStart,
  dragOver,
  dragEnd,
  clearCurrentStore,
  initIsCurrent,
  beforeUnmount,
  wrapMounted,
  switchToggle,
  initTreeStore,
  getSameDataIndex,
  loopGetTreeData,
  cancelDelete,
  deleteAction,
  deleteConfirm,
  openEdit,
  saveNode,
  addNode,
  editNode,
  closeEdit,
  saveEdit,
  setAddDisabledKeys,
  setEditDisabledKeys,
  setDeleteDisabledKeys,
  initPlainNodeStore,
  handleCheckPlainNode,
  handleClickPlainNode,
  setCheckedByNodeKey
} from './index'
import { random } from '@opentiny/utils'

export const api = [
  'state',
  'closeMenu',
  'filter',
  'getNodeKey',
  'getNodePath',
  'getCheckedNodes',
  'getCheckedKeys',
  'getCurrentNode',
  'getCurrentKey',
  'setCheckedNodes',
  'setCheckedKeys',
  'setChecked',
  'getHalfCheckedNodes',
  'getHalfCheckedKeys',
  'setCurrentNode',
  'setCurrentKey',
  'getNode',
  'remove',
  'append',
  'insertBefore',
  'insertAfter',
  'handleNodeExpand',
  'updateKeyChildren',
  'initTabIndex',
  'handleKeydown',
  'setCurrentRadio',
  'expandAllNodes',
  'clearCurrentStore',
  'switchToggle',
  'initTreeStore',
  'getSameDataIndex',
  'loopGetTreeData',
  'cancelDelete',
  'deleteAction',
  'deleteConfirm',
  'openEdit',
  'saveNode',
  'addNode',
  'editNode',
  'closeEdit',
  'saveEdit',
  'setAddDisabledKeys',
  'setEditDisabledKeys',
  'setDeleteDisabledKeys',
  'handleCheckPlainNode',
  'handleClickPlainNode',
  'setCheckedByNodeKey'
]

const initState = ({ reactive, emitter, props, computed, api, TreeAdapter }) => {
  const state = reactive({
    loaded: !props.lazy,
    checkEasily: false,
    root: null,
    store: null,
    treeItems: null,
    currentNode: null,
    checkboxItems: [],
    isEmpty: computed(() => api.computedIsEmpty(props, state)),
    emitter: emitter(),
    expandIcon: props.expandIcon,
    shrinkIcon: props.shrinkIcon,
    expandIconColor: props.expandIconColor,
    shrinkIconColor: props.shrinkIconColor,
    dragState: { showDropIndicator: false, draggingNode: null, dropNode: null, allowDrop: true },
    currentRadio: { value: null },
    children: computed({
      get: () => api.getChildren(props, state),
      set: (data) => api.setChildren(data)
    }),
    treeItemArray: computed(() => api.computedTreeItemArray(props, state)),
    showEmptyText: computed(() => api.computedShowEmptyText(props, state)),
    currentStore: { flag: false, node: null },
    action: {
      deleteDisabled: [],
      editDisabled: [],
      addDisabled: [],
      show: false,
      node: null,
      data: [],
      label: '',
      type: '',
      isLeaf: false,
      isSaveChildNode: false,
      referenceElm: null,
      popoverVisible: false
    },
    treeEdit: {
      addData: [],
      deleteData: [],
      editData: []
    },
    newNodeId: Math.floor(random() * 10000),
    plainNodeStore: {},
    allNodeKeys: [],
    renderedChildNodes: computed(() => {
      return state.root.childNodes.filter((childNode) => (TreeAdapter ? TreeAdapter.shouldRender(childNode) : true))
    }),
    // tiny 新增
    filterText: '' // 记录当前过滤的内容
  })

  return state
}

const initApi = ({ state, dispatch, broadcast, props, vm, constants, t, emit, api, TreeAdapter }) => ({
  state,
  dispatch,
  broadcast,
  setChildren: setChildren(props),
  getChildren: getChildren(),
  computedTreeItemArray: computedTreeItemArray(),
  computedIsEmpty: computedIsEmpty(),
  watchDefaultCheckedKeys: watchDefaultCheckedKeys(state),
  watchData: watchData({ state }),
  watchCheckboxItems: watchCheckboxItems(),
  watchCheckStrictly: watchCheckStrictly(state),
  updated: updated({ vm, state }),
  filter: filter({ props, state, api }),
  getNodeKey: getNodeKey(props),
  getNodePath: getNodePath({ props, state }),
  getCheckedNodes: getCheckedNodes(state),
  getCheckedKeys: getCheckedKeys(state),
  getCurrentNode: getCurrentNode(state),
  setCheckedNodes: setCheckedNodes({ props, state }),
  setCheckedKeys: setCheckedKeys({ props, state, api }),
  setChecked: setChecked(state),
  getHalfCheckedNodes: getHalfCheckedNodes(state),
  getHalfCheckedKeys: getHalfCheckedKeys(state),
  setCurrentNode: setCurrentNode({ props, state }),
  setCurrentKey: setCurrentKey({ props, state }),
  getNode: getNode(state),
  remove: remove(state),
  append: append(state),
  insertBefore: insertBefore(state),
  insertAfter: insertAfter(state),
  updateKeyChildren: updateKeyChildren({ props, state }),
  initTabIndex: initTabIndex({ vm, state }),
  handleKeydown: handleKeydown({ vm, state, TreeAdapter }),
  computedShowEmptyText: computedShowEmptyText({ constants, t }),
  setCurrentRadio: setCurrentRadio({ props, state }),
  expandAllNodes: expandAllNodes({ state }),
  dragStart: dragStart({ props, state, emit }),
  dragOver: dragOver({ props, state, emit, vm }),
  dragEnd: dragEnd({ state, emit }),
  clearCurrentStore: clearCurrentStore(state),
  initIsCurrent: debounce(20, initIsCurrent({ props, state })),
  setCheckedByNodeKey: setCheckedByNodeKey({ props, state })
})

const initWatcher = ({ watch, props, api, state, isVue2 }) => {
  watch(() => props.defaultCheckedKeys, api.watchDefaultCheckedKeys)

  watch(() => props.defaultExpandedKeys, api.watchDefaultExpandedKeys)

  watch(() => props.defaultExpandedKeysHighlight, api.initIsCurrent)

  // currentNodeKey 原先只在 initTreeStore 建 store 时生效一次；挂载后再变化（如 select 单选
  // 切换选中项、query-builder 新增行先挂占位再选值）高亮不会跟随。这里补齐 prop 驱动的高亮更新。
  // 未配置 nodeKey 时跳过，保持 api.setCurrentKey 的 nodeKey 必填约束不被破坏。
  watch(
    () => props.currentNodeKey,
    (key) => {
      if (!props.nodeKey) {
        return
      }

      // nullish key 不查节点：getNode(null) 会走 getNodeKey(this.key, null) 读 null[key] 抛错，
      // 导致 setCurrentKey(null) 的清空分支执行不到，旧选中与持久化 key 残留。
      // 直接交给 setCurrentKey 走清空分支。
      const node = isNull(key) ? null : state.store.getNode(key)

      // 与点击路径（tree-node handleClick → clearCurrentStore）对齐：新选中节点接管高亮前，
      // 先清掉 defaultExpandedKeysHighlight 经 initIsCurrent 写入 currentStore 的独立高亮，
      // 避免默认高亮节点与新选中节点同时带 is-current。key 尚未命中节点时不清理。
      if (node) {
        api.clearCurrentStore(node)
      }

      api.setCurrentKey(key)
    }
  )

  watch(() => props.data, api.watchData, { deep: !isVue2 })

  watch(() => props.checkboxItems, api.watchCheckboxItems)

  watch(() => props.checkStrictly, api.watchCheckStrictly)

  watch(() => props.defaultCheckedKeys, api.setCurrentRadio, { immediate: true })

  watch(
    () => props.deleteDisabledKeys,
    (value) => (state.action.deleteDisabled = value || []),
    { immediate: true }
  )
  watch(
    () => props.editDisabledKeys,
    (value) => (state.action.editDisabled = value || []),
    { immediate: true }
  )
  watch(
    () => props.addDisabledKeys,
    (value) => (state.action.addDisabled = value || []),
    { immediate: true }
  )
}

export const renderless = (
  props,
  { computed, onMounted, onUpdated, reactive, watch, provide, onBeforeUnmount, inject },
  { vm, t, emit, constants, broadcast, dispatch, service, emitter, nextTick },
  { isVue2 }
) => {
  const api = {}
  const TreeAdapter = inject('TreeAdapter', null)
  const state = initState({ reactive, emitter, props, computed, api, TreeAdapter })

  provide('parentEmitter', state.emitter)

  Object.assign(api, initApi({ state, dispatch, broadcast, props, vm, constants, t, emit, api, TreeAdapter }), {
    closeMenu: closeMenu(state),
    mounted: mounted({ api, vm }),
    created: created({ api, props, state }),
    getCurrentKey: getCurrentKey({ api, props }),
    handleNodeExpand: handleNodeExpand(emit),
    beforeUnmount: beforeUnmount({ api, vm, state }),
    wrapMounted: wrapMounted({ api, props, service }),
    initTreeStore: initTreeStore({ api, props, state, emit }),
    deleteAction: deleteAction({ state, api, emit }),
    deleteConfirm: deleteConfirm({ state, props, api }),
    getSameDataIndex,
    loopGetTreeData,
    cancelDelete: cancelDelete({ state }),
    openEdit: openEdit({ props, state, api, emit }),
    saveNode: saveNode({ state, emit, api }),
    addNode: addNode({ api, props, state }),
    editNode: editNode({ state }),
    closeEdit: closeEdit({ props, state, api, emit }),
    saveEdit: saveEdit({ props, state, emit }),
    setAddDisabledKeys: setAddDisabledKeys({ state }),
    setEditDisabledKeys: setEditDisabledKeys({ state }),
    setDeleteDisabledKeys: setDeleteDisabledKeys({ state }),
    watchDefaultExpandedKeys: watchDefaultExpandedKeys({ state, api, nextTick }),
    switchToggle: switchToggle({ state }),
    initPlainNodeStore: initPlainNodeStore({ props, state }),
    handleCheckPlainNode: handleCheckPlainNode({ props, emit }),
    handleClickPlainNode: handleClickPlainNode(emit)
  })

  api.created()

  initWatcher({ watch, props, api, state, isVue2 })

  onMounted(api.wrapMounted)

  onUpdated(api.updated)

  onBeforeUnmount(api.beforeUnmount)

  return api
}
