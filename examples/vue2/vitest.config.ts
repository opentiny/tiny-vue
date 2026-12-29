import path from 'node:path'
import { defineConfig } from 'vitest/config'
import { loadEnv } from 'vite'
import virtualTemplatePlugin from '@opentiny-internal/unplugin-virtual-template/vite'
import { createVuePlugin as vue2Plugin } from 'vite-plugin-vue2'

// eslint-disable-next-line import/default -- The package's Vite import condition exports the plugin as default.
import scriptSetupPlugin from 'unplugin-vue2-script-setup/vite'
import { createSvgPlugin as vue2SvgPlugin } from 'vite-plugin-vue2-svg'
import importPlugin from '@opentiny/vue-vite-import'
import { TailwindCSSVitePlugin } from 'tailwindcss-vite-plugin'
import { getAlias } from '../../internals/cli/src/config/vite'

const pathResolve = (...paths: string[]) => path.resolve(__dirname, ...paths).replace(/\\/g, '/')

export default defineConfig((config) => {
  const env = loadEnv(config.mode, process.cwd(), '')

  return {
    plugins: [
      virtualTemplatePlugin({ include: ['**/packages/vue/**/src/index.ts'], env }),
      vue2Plugin({
        jsx: true,
        include: [/\.vue$/, /\.md$/]
      }),
      scriptSetupPlugin(),
      vue2SvgPlugin(),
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
        },
        {
          find: /^@opentiny\/vue-icon\/(.*)$/,
          replacement: `${pathResolve('../../packages/vue-icon/src')}/$1`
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
      alias: {
        '@vue/composition-api': path.resolve('node_modules/@vue/composition-api'),
        'vue': path.resolve('node_modules/vue/dist/vue.esm.js'),
        '@vue/test-utils': path.resolve('node_modules/@vue/test-utils'),
        '@tiptap/vue': '@tiptap/vue-2',
        '@vue/babel-helper-vue-jsx-merge-props': path.resolve(
          'node_modules/@vue/babel-helper-vue-jsx-merge-props/dist/helper.js'
        ),
        ...getAlias(2)
      }
    }
  }
})
