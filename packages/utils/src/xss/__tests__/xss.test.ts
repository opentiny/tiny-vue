import { expect, test } from 'vitest'
import * as xss from '../index'

test('测试 filterUrl,filterHtml, 整个组件库只用到这2个函数', async () => {
  const { filterHtml, filterUrl } = xss.default

  // 过滤DOM中的危险语句
  expect(filterHtml(`<a href="javascript:alert('XSS')">Click Me</a>`)).toMatchInlineSnapshot(`"<a href>Click Me</a>"`)

  // 过滤控制字符
  expect(filterUrl(`hello\uFEFFworld`)).toMatchInlineSnapshot(`"helloworld"`)
  // 过滤可执行代码
  expect(filterUrl(`javascript:alert('XSS')`)).toMatchInlineSnapshot(`""`)
  expect(filterUrl(`data:text/html,<h1>xss</h1>`)).toMatchInlineSnapshot(`""`)
  // 正常字符
  expect(filterUrl(`https://s.com/user`)).toMatchInlineSnapshot(`"https://s.com/user"`)
})

test('filterImageUrl allows supported image data URLs and filters unsafe URLs', () => {
  expect(xss.filterImageUrl('data:image/png;base64,abc=')).toBe('data:image/png;base64,abc=')
  expect(xss.filterImageUrl('data:application/octet-stream;base64,abc=')).toBe(
    'data:application/octet-stream;base64,abc='
  )
  expect(xss.filterImageUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBe('data:image/svg+xml;base64,PHN2Zz4=')
  expect(xss.filterImageUrl('data:image/svg+xml,%3Csvg%3E')).toBe('data:image/svg+xml,%3Csvg%3E')
  expect(xss.filterImageUrl('data:text/html,<script>alert(1)</script>')).toBe('')
  expect(xss.filterImageUrl('javascript:alert(1)')).toBe('')
  expect(xss.filterImageUrl('https://example.com/image.png')).toBe('https://example.com/image.png')
})
