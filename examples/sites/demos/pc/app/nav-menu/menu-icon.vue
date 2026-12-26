<template>
  <div class="preview">
    <tiny-button @click="alternateIcon = !alternateIcon">切换系统图标</tiny-button>
    <tiny-nav-menu :data="menuData"></tiny-nav-menu>
  </div>
</template>

<script>
import { TinyButton, TinyNavMenu } from '@opentiny/vue'
import { h } from '@opentiny/vue-common'
import { iconSetting, iconUser } from '@opentiny/vue-icon'

const SettingIcon = iconSetting()
const UserIcon = iconUser()

export default {
  components: {
    TinyButton,
    TinyNavMenu
  },
  data() {
    return {
      alternateIcon: false,
      menuData: [
        {
          title: '系统管理',
          id: 'system',
          icon: () => h(this.alternateIcon ? UserIcon : SettingIcon),
          children: [
            {
              title: '用户管理',
              id: 'users',
              icon: () => h(UserIcon),
              children: [
                {
                  title: '角色管理',
                  id: 'roles',
                  icon: () => h(SettingIcon),
                  children: [
                    {
                      title: '权限配置',
                      id: 'permissions',
                      icon: () => h(SettingIcon),
                      children: [{ title: '权限详情', id: 'details', icon: () => h(UserIcon) }]
                    }
                  ]
                },
                { title: '操作日志', id: 'logs' }
              ]
            }
          ]
        },
        { title: '帮助', id: 'help' }
      ]
    }
  }
}
</script>

<style scoped>
.preview {
  min-height: 450px;
}

.tiny-button {
  margin-bottom: var(--tv-space-xl);
}
</style>
