import path from 'node:path'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import virtualTemplatePlugin from '@opentiny-internal/unplugin-virtual-template/vite'
import vue3Plugin from '@vitejs/plugin-vue'
import vue3JsxPlugin from '@vitejs/plugin-vue-jsx'
import vue3SvgPlugin from 'vite-svg-loader'
import importPlugin from '@opentiny/vue-vite-import'
import { TailwindCSSVitePlugin } from 'tailwindcss-vite-plugin'
import { getAlias } from '../../internals/cli/src/config/vite'

const pathResolve = (...paths: string[]) => path.resolve(__dirname, ...paths).replace(/\\/g, '/')

export default defineConfig((config) => {
  const env = loadEnv(config.mode, process.cwd(), '')

  return {
    plugins: [
      virtualTemplatePlugin({ include: ['**/packages/vue/**/src/index.ts'], env }),
      vue3Plugin({
        include: [/\.vue$/, /\.md$/]
      }),
      vue3JsxPlugin(),
      vue3SvgPlugin(),
      importPlugin([
        {
          libraryName: '@opentiny/vue'
        },
        ...['icon', 'icon-saas'].map((lib) => ({
          libraryName: `@opentiny/vue-${lib}`,
          customName: (name: string) => {
            return name === 'default' ? `@opentiny/vue-${lib}$` : `@opentiny/vue-${lib}/${name.replace(/^icon-/, '')}`
          }
        }))
      ]),
      TailwindCSSVitePlugin({
        config: pathResolve('tailwind.config.cjs'),
        entry: pathResolve('src/index.css')
      })
    ],
    optimizeDeps: {
      disabled: true
    },
    define: {
      'process.env': env
    },
    resolve: {
      extensions: ['.js', '.ts', '.tsx', '.vue', '.json'],
      alias: [
        {
          find: /^@opentiny\/vue$/,
          replacement: pathResolve('../../packages/vue/index.ts')
        }
      ]
    },
    test: {
      css: { include: [/\/theme(?:-saas)?\/src\/split\/index\.less\?inline$/] },
      open: false,
      clearMocks: true,
      environment: 'jsdom',
      setupFiles: ['./vitest.setup.ts'],
      transformMode: {
        web: [/\.[jt]sx$/]
      },
      include: ['../../packages/vue/src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      exclude: ['../../packages/vue/src/**/{node_modules,dist}/**'],
      server: {
        deps: {
          // fluent-editor / quill 的 ESM 入口缺少文件后缀，Vitest 直接按 Node 解析会失败
          inline: ['@opentiny/fluent-editor', 'quill']
        }
      },
      // 如果没有找到测试用例，不报错
      passWithNoTests: true,
      alias: {
        'vue': path.resolve('node_modules/vue/dist/vue.esm-bundler.js'),
        '@vue/test-utils': path.resolve('node_modules/@vue/test-utils'),
        '@tiptap/vue': '@tiptap/vue-3',
        ...getAlias(3)
      }
    }
  }
})
