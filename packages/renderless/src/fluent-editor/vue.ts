import {
  beforeUnmount,
  computePreviewOptions,
  stringToJson,
  doPreview,
  fileHandler,
  fileOperationToSev,
  getFileUploadUrl,
  handleDblclick,
  handlers,
  handleUploadFile,
  handleUploadImage,
  imageHandler,
  init,
  initContent,
  inputFileHandler,
  insertFileToEditor,
  insertImageToEditor,
  lineheightHandler,
  mounted,
  redoHandler,
  selectionChange,
  textChange,
  undoHandler,
  uploaderDflsHandler,
  uploadImageToSev,
  setToolbarTips,
  getOuterHTML,
  setToolbarTitle,
  addFullscreenchange,
  removeFullscreenchange,
  keyDownHandler,
  computeZIndex,
  handleComposition,
  handleCompositionstart,
  handleCompositionend,
  removeHandleComposition,
  checkTableISEndElement,
  alignHandler,
  handleLinkClick,
  bindTableToolsScroll,
  unbindTableToolsScroll
} from './index'
import { defaultOption, iconOption, iconOptionMobileFirst, simpleToolbar } from './options'

export const api = ['state', 'init', 'initContent', 'selectionChange', 'textChange', 'doPreview', 'handleDblclick']

const initState = ({ api, reactive, computed, props }) => {
  const state = reactive({
    promises: [],
    promisesData: [],
    cbNum: 0,
    innerOptions: {},
    innerContent: '',
    fileUploadUrl: (props.fileUpload && props.fileUpload.url) || '',
    quill: null,
    linkClickHandler: null,
    fileInput: null,
    tableToolsScrollHandler: null,
    tableToolsScrollRaf: null,
    tableToolsScrollTargets: null,
    previewOptions: computed(() => api.computePreviewOptions()),
    previewImgUrl: '',
    showPreview: false,
    content: props.modelValue || props.content,
    isFullscreen: false,
    zIndex: computed(() => api.computeZIndex()),
    icons: [
      'IconEditorAlignCenter',
      'IconEditorAlignLeft',
      'IconEditorAlignRight',
      'IconEditorBackground',
      'IconEditorBold',
      'IconEditorCode',
      'IconEditorDeleteline',
      'IconEditorEraser',
      'IconEditorItalic',
      'IconEditorLeftBorder',
      'IconEditorList',
      'IconEditorListDot',
      'IconEditorListNum',
      'IconEditorMenuLeft',
      'IconEditorMenuRight',
      'IconEditorQuote',
      'IconEditorRedo',
      'IconEditorRightBorder',
      'IconEditorSub',
      'IconEditorSubtitle',
      'IconEditorSuper',
      'IconEditorTable',
      'IconEditorTextcolor',
      'IconEditorTitle',
      'IconEditorUnderline',
      'IconEditorUndo',
      'IconEditorVideo',
      'IconLink',
      'IconPicture',
      'IconCloudUpload',
      'IconFullscreen'
    ]
  })

  return state
}

const initApi = ({ api, state, service, emit, props, nextTick, FluentEditor, UploaderDfls, Delta, vm, t, mode }) => {
  Object.assign(api, {
    state,
    getFileUploadUrl: getFileUploadUrl({ service }),
    selectionChange: selectionChange({ emit, state }),
    fileOperationToSev: fileOperationToSev({ state }),
    undoHandler: undoHandler({ state }),
    redoHandler: redoHandler({ state }),
    lineheightHandler: lineheightHandler({ state, FluentEditor }),
    alignHandler: alignHandler({ state, FluentEditor }),
    inputFileHandler: inputFileHandler({ state, UploaderDfls }),
    insertFileToEditor: insertFileToEditor({ state, FluentEditor, Delta }),
    insertImageToEditor: insertImageToEditor({ state, FluentEditor, Delta }),
    uploadImageToSev: uploadImageToSev({ state }),
    doPreview: doPreview({ props, state, nextTick }),
    stringToJson: stringToJson({ props }),
    setToolbarTips: setToolbarTips({
      api,
      vm,
      FluentEditor,
      iconOption: mode === 'mobile-first' ? iconOptionMobileFirst : iconOption
    }),
    getOuterHTML: getOuterHTML(),
    setToolbarTitle: setToolbarTitle({ state, t }),
    bindTableToolsScroll: bindTableToolsScroll({ state, api }),
    unbindTableToolsScroll: unbindTableToolsScroll({ state })
  })
}

const mergeApi = (args) => {
  let { api, publicApi, state, service, emit, props, vm, i18n, watch, nextTick, useBreakpoint } = args
  let { constants, FluentEditor, UploaderDfls, Delta, defaultOptions } = args

  Object.assign(api, {
    init: init({
      api,
      publicApi,
      emit,
      props,
      service,
      state,
      FluentEditor,
      UploaderDfls,
      defaultOptions,
      vm,
      useBreakpoint,
      simpleToolbar
    }),
    initContent: initContent({ state, props, api, nextTick }),
    fileHandler: fileHandler({ api, state, props }),
    imageHandler: imageHandler({ api, state, props }),
    uploaderDflsHandler: uploaderDflsHandler({ api, modules: defaultOptions.modules, props }),
    handleUploadFile: handleUploadFile({ api, UploaderDfls }),
    handleUploadImage: handleUploadImage({ state, api, FluentEditor, Delta, UploaderDfls }),
    handlers: handlers({ api }),
    mounted: mounted({ api, props, state, i18n, watch }),
    beforeUnmount: beforeUnmount({ api, publicApi, state, vm }),
    computePreviewOptions: computePreviewOptions({ props, state, constants, api }),
    handleDblclick: handleDblclick({ props, api }),
    textChange: textChange({ emit, vm, state, props, api }),
    keyDownHandler: keyDownHandler({ state }),
    computeZIndex: computeZIndex({ constants, props }),
    addFullscreenchange: addFullscreenchange({ api }),
    removeFullscreenchange: removeFullscreenchange({ api }),
    handleComposition: handleComposition({ state, api }),
    handleCompositionstart: handleCompositionstart({ state }),
    handleCompositionend: handleCompositionend({ state }),
    removeHandleComposition: removeHandleComposition({ state, api }),
    handleLinkClick: handleLinkClick({ props, state })
  })
}

const PUBLIC_METHODS = api.filter((name) => name !== 'state')

const bindPublicApi = (api, impl) => {
  PUBLIC_METHODS.forEach((name) => {
    api[name] = (...args) => impl[name]?.(...args)
  })
}

const bootEditor = ({
  api,
  impl,
  state,
  service,
  emit,
  props,
  nextTick,
  FluentEditor,
  vm,
  t,
  mode,
  i18n,
  watch,
  useBreakpoint,
  constants
}) => {
  const { DEFAULTS: UploaderDfls } = FluentEditor.imports['modules/uploader']
  const Delta = FluentEditor.imports.delta
  const defaultOptions = defaultOption({ FluentEditor, state, mentionObj: props.mentionObj })

  initApi({ api: impl, state, service, emit, props, nextTick, FluentEditor, UploaderDfls, Delta, vm, t, mode })

  const args = { api: impl, publicApi: api, state, service, emit, props, vm, i18n, watch, nextTick, useBreakpoint }

  Object.assign(args, { constants, FluentEditor, UploaderDfls, Delta, defaultOptions })

  mergeApi(args)

  return UploaderDfls
}

const initWatch = ({ watch, state, api, props, vm }) => {
  watch(
    () => props.modelValue,
    (value) => {
      const editorRoot = vm.$refs.editor?.children?.[0]

      if (editorRoot && checkTableISEndElement(editorRoot)) {
        state.content = value + '<p><br></p><p><br></p>'
      } else {
        state.content = value
      }
      api.initContent()
    }
  )

  watch(
    () => props.content,
    (value) => {
      state.content = value
      api.initContent()
    }
  )

  watch(
    () => props.disabled,
    (value) => {
      if (state.quill) {
        state.quill.enable(!value)
      }
    }
  )
}

export const renderless = (
  props,
  { reactive, watch, onMounted, onBeforeUnmount, computed },
  { service, emit, i18n, constants, nextTick, vm, t, useBreakpoint, mode },
  { loadFluentEditor }
) => {
  const api = {}
  const impl = {}
  const state = initState({ reactive, computed, api, props })
  // useBreakpoint 内部会注册 onBeforeUnmount，必须在 setup 同步阶段调用
  const breakpoint = useBreakpoint()
  const getBreakpoint = () => breakpoint
  let UploaderDfls = null
  let unmounted = false

  api.state = state
  api.computePreviewOptions = computePreviewOptions({ props, state, constants, api })
  api.computeZIndex = computeZIndex({ constants, props })
  bindPublicApi(api, impl)
  api.doPreview = doPreview({ props, state, nextTick })

  initWatch({ watch, state, api, props, vm })

  onMounted(async () => {
    const FluentEditor = await loadFluentEditor()

    if (unmounted) {
      return
    }

    UploaderDfls = bootEditor({
      api,
      impl,
      state,
      service,
      emit,
      props,
      nextTick,
      FluentEditor,
      vm,
      t,
      mode,
      i18n,
      watch,
      useBreakpoint: getBreakpoint,
      constants
    })
    impl.mounted()
  })

  onBeforeUnmount(() => {
    unmounted = true

    if (UploaderDfls) {
      UploaderDfls.handler = null
      UploaderDfls.imagePasteFailCallback = null
    }

    impl.beforeUnmount?.()
  })

  return api
}
