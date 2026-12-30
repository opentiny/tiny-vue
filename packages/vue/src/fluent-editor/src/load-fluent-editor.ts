export const loadFluentEditor = async () => {
  const fluentEditorModule = await import('@opentiny/fluent-editor')

  return fluentEditorModule.default ?? fluentEditorModule
}
