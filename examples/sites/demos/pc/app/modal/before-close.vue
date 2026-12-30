<template>
  <div>
    <h2>函数式调用：</h2>
    <div class="content">
      <tiny-button @click="messageClick"> 函数式弹窗1 </tiny-button>
    </div>

    <h2>标签式调用</h2>
    <div class="content">
      <tiny-modal
        v-model="mainVisible"
        :width="600"
        :height="300"
        :before-close="handleBeforeClose"
        title="关闭前拦截"
        message="只有点击确认才能关闭"
        show-footer
      >
      </tiny-modal>

      <tiny-button @click="mainVisible = true"> 标签式弹窗</tiny-button>
    </div>
  </div>
</template>

<script lang="jsx">
import { Button, Modal } from '@opentiny/vue'

export default {
  components: {
    TinyButton: Button,
    TinyModal: Modal
  },
  data() {
    return {
      mainVisible: false
    }
  },
  methods: {
    handleBeforeClose(type) {
      return type === 'confirm'
    },
    // 函数式调用：
    messageClick() {
      Modal.confirm({
        message: '只有点击确认才能关闭',
        title: '关闭前拦截',
        status: 'warning',
        width: '600',
        height: '300',
        beforeClose: (type) => {
          return type === 'confirm'
        }
      })
    }
  }
}
</script>

<style scoped>
h2 {
  font-size: 16px;
  font-weight: bold;
  margin: 20px 0 12px;
}
.content {
  margin: 8px;
}
</style>
