// jsdom 未实现 execCommand，FluentEditor 初始化图片模块时会调用它
if (typeof document.execCommand !== 'function') {
  document.execCommand = () => false
}
