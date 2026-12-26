<template>
  <li
    class="sub-item"
    :class="{
      'only-secondary-title': secondary && !item.children,
      'third-title': item.children && item.children.length
    }"
    role="listitem"
  >
    <component
      :is="navMenu.getTag(item)"
      :to="navMenu.getRoute(item)"
      role="menuitem"
      :class="{ selected: navMenu.getLastChildSelected(item, index, parentIndex) }"
      @click="navMenu.clickMenu(item, index, parentIndex)"
    >
      <item-icon v-if="item.icon" :render-icon="item.icon" />
      {{ item.title }}
    </component>
    <ul v-if="item.children && item.children.length" role="menu">
      <nav-menu-item
        v-for="(child, childIndex) in item.children"
        :key="childIndex + (child.title || '')"
        :item="child"
        :index="index + '-' + childIndex"
        :parent-index="parentIndex"
      />
    </ul>
  </li>
</template>

<script lang="ts">
import { defineComponent, type PropType } from '@opentiny/vue-common'
import type { menuItemType } from '@opentiny/vue-renderless/types/nav-menu.type'
import ItemIcon from './item-icon'

export default defineComponent({
  name: 'NavMenuItem',
  inject: ['navMenu'],
  components: { ItemIcon },
  props: {
    item: { type: Object as PropType<menuItemType>, required: true },
    index: { type: [Number, String] as PropType<number | string>, required: true },
    parentIndex: { type: Number, required: true },
    secondary: Boolean
  }
})
</script>
