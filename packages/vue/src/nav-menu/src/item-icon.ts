import { defineComponent, h, type PropType, type VNode } from '@opentiny/vue-common'

export default defineComponent({
  props: {
    renderIcon: {
      type: Function as PropType<() => VNode>,
      required: true
    }
  },
  render() {
    return h('span', { class: 'tiny-nav-menu__item-icon', attrs: { 'aria-hidden': 'true' } }, [this.renderIcon()])
  }
})
