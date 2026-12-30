// 末端轴名称画在轴线外侧。huicharts 主题默认 nameGap 8、字号 14（fontSizeMd → xAxisNameFontSize）。
// extend.xAxis 会整段替换已套主题的坐标轴，缺省值回到 ECharts：nameGap 15、字号 12。
import Theme from '@opentiny/huicharts/feature/token'

const THEME_NAME_GAP = 8
const THEME_FONT_SIZE = 14
const ECHARTS_NAME_GAP = 15
const ECHARTS_FONT_SIZE = 12
const NAME_EDGE_GAP = 4
const DEFAULT_PADDING = [50, 20, 50, 20]

type PaddingValue = number | string

interface AxisNameTextStyle {
  fontSize?: number | string
}

interface AxisOption {
  name?: string
  nameLocation?: string
  nameGap?: number | string
  nameTextStyle?: AxisNameTextStyle
}

interface ChartExtend {
  xAxis?: AxisOption | AxisOption[] | string
}

interface ChartOption {
  padding?: PaddingValue[]
  chartPadding?: PaddingValue[]
  xAxis?: AxisOption | AxisOption[] | string
  xAxisName?: string
  theme?: string
  extend?: ChartExtend
}

export interface AxisNameSpaceExtra {
  chartWidth?: number
  extendXAxis?: ChartOption['xAxis']
}

interface AxisMeasureContext {
  fontSize: number
  nameGap: number
  allowTopLevelName: boolean
}

function estimateAxisNameWidth(name: string, fontSize: number): number {
  let width = 0

  for (const char of name) {
    const code = char.codePointAt(0) || 0
    width += code > 255 ? fontSize : fontSize * 0.62
  }

  return Math.ceil(width)
}

function measureByCanvas(name: string, fontSize: number): number {
  if (typeof document === 'undefined') return 0
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return 0

  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')

    if (!context) return 0

    context.font = `${fontSize}px sans-serif`
    const width = context.measureText(name).width

    return Number.isFinite(width) ? width : 0
  } catch {
    return 0
  }
}

function measureAxisNameWidth(name: string, fontSize: number): number {
  return Math.max(estimateAxisNameWidth(name, fontSize), measureByCanvas(name, fontSize))
}

export function getRequiredAxisNameSpace(name: string, fontSize = THEME_FONT_SIZE, nameGap = THEME_NAME_GAP): number {
  return Math.ceil(nameGap + measureAxisNameWidth(name, fontSize) + NAME_EDGE_GAP)
}

function toAxisList(xAxis: ChartOption['xAxis']): AxisOption[] {
  if (Array.isArray(xAxis)) {
    return xAxis.filter((item): item is AxisOption => Boolean(item) && typeof item === 'object')
  }

  if (xAxis && typeof xAxis === 'object') return [xAxis]

  return []
}

function resolveThemeName(theme?: string): string {
  const name = theme || 'cloud-light'
  const lower = name.toLowerCase()

  if (lower.includes('cloud-light')) return 'cloud-light'
  if (lower.includes('cloud-dark')) return 'cloud-dark'

  return name
}

function readThemeAxisStyle(theme?: string): { fontSize: number; nameGap: number } {
  const fallback = { fontSize: THEME_FONT_SIZE, nameGap: THEME_NAME_GAP }

  try {
    const config = Theme.getConfig(resolveThemeName(theme)) as { xAxisNameFontSize?: number; xAxisNameGap?: number }
    const fontSize = Number(config?.xAxisNameFontSize)
    const nameGap = Number(config?.xAxisNameGap)

    return {
      fontSize: fontSize > 0 ? fontSize : fallback.fontSize,
      nameGap: Number.isFinite(nameGap) ? nameGap : fallback.nameGap
    }
  } catch {
    return fallback
  }
}

function parsePositiveNumber(raw: number | string | undefined): number | null {
  if (typeof raw === 'number' && raw > 0) return raw

  if (typeof raw === 'string') {
    const parsed = parseFloat(raw)

    if (parsed > 0) return parsed
  }

  return null
}

function resolveFontSize(axis: AxisOption, fallback: number): number {
  return parsePositiveNumber(axis.nameTextStyle?.fontSize) ?? fallback
}

function resolveNameGap(axis: AxisOption, fallback: number): number {
  if (axis.nameGap == null || axis.nameGap === '') return fallback

  const gap = Number(axis.nameGap)

  return Number.isFinite(gap) ? gap : fallback
}

// name() 先写入 xAxisName || axis.name，随后 merge(xAxisUnit, xAxisItem) 用 axis.name 覆盖。
function resolveDisplayedName(axis: AxisOption, xAxisName: string | undefined, allowTopLevelName: boolean): string {
  if (Object.prototype.hasOwnProperty.call(axis, 'name') && axis.name != null) return String(axis.name)
  if (allowTopLevelName && xAxisName) return String(xAxisName)

  return ''
}

function mergeAxis(base: AxisOption, extra: AxisOption): AxisOption {
  return {
    ...base,
    ...extra,
    nameTextStyle: {
      ...base.nameTextStyle,
      ...extra.nameTextStyle
    }
  }
}

function mergeExtendAxes(axes: AxisOption[], extendXAxis: ChartOption['xAxis']): AxisOption[] {
  if (Array.isArray(extendXAxis)) {
    const extras = toAxisList(extendXAxis)
    const length = Math.max(axes.length, extras.length)
    const merged: AxisOption[] = []

    for (let index = 0; index < length; index++) {
      merged.push(mergeAxis(axes[index] || {}, extras[index] || {}))
    }

    return merged
  }

  if (extendXAxis && typeof extendXAxis === 'object') {
    return axes.map((axis) => mergeAxis(axis, extendXAxis))
  }

  return axes
}

function collectAxes(
  option: ChartOption,
  extra?: AxisNameSpaceExtra
): { axes: AxisOption[]; context: AxisMeasureContext } {
  const themeStyle = readThemeAxisStyle(option.theme)
  let axes = toAxisList(option.xAxis)
  let context: AxisMeasureContext = {
    fontSize: themeStyle.fontSize,
    nameGap: themeStyle.nameGap,
    allowTopLevelName: true
  }

  if (!axes.length && option.xAxisName) axes = [{}]

  const replacedAxes = toAxisList(option.extend?.xAxis)

  // selfSetting 写入的 xAxis 属性，以及 options.extend.xAxis，都会在 mergeExtend 中整段替换。
  if (replacedAxes.length) {
    axes = replacedAxes
    context = {
      fontSize: ECHARTS_FONT_SIZE,
      nameGap: ECHARTS_NAME_GAP,
      allowTopLevelName: false
    }
  }

  if (extra?.extendXAxis && (Array.isArray(extra.extendXAxis) || typeof extra.extendXAxis === 'object')) {
    axes = mergeExtendAxes(axes.length ? axes : [{}], extra.extendXAxis)
  }

  return { axes, context }
}

function normalizePadding(padding?: PaddingValue[]): PaddingValue[] {
  if (!Array.isArray(padding) || padding.length === 0) return [...DEFAULT_PADDING]
  if (padding.length === 1) return [padding[0], DEFAULT_PADDING[1], padding[0], DEFAULT_PADDING[3]]
  if (padding.length === 2) return [padding[0], padding[1], padding[0], padding[1]]
  if (padding.length === 3) return [padding[0], padding[1], padding[2], padding[1]]

  return [padding[0], padding[1], padding[2], padding[3]]
}

function resolvePaddingLength(value: PaddingValue | undefined, chartWidth: number): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value

  if (typeof value === 'string') {
    const text = value.trim()

    if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text)

    const percent = text.match(/^(-?\d+(\.\d+)?)%$/)

    if (percent && chartWidth > 0) return (Number(percent[1]) / 100) * chartWidth
  }

  return null
}

function raisePadding(padding: PaddingValue[], index: number, required: number, chartWidth: number): boolean {
  const current = resolvePaddingLength(padding[index], chartWidth)

  if (current == null || current >= required) return false

  padding[index] = required

  return true
}

export function reserveXAxisNameSpace<T extends ChartOption>(option: T, extra?: AxisNameSpaceExtra): T {
  if (!option || typeof option !== 'object') return option

  const { axes, context } = collectAxes(option, extra)

  if (!axes.length) return option

  let needRight = 0
  let needLeft = 0

  axes.forEach((axis) => {
    const name = resolveDisplayedName(axis, option.xAxisName, context.allowTopLevelName)

    if (!name) return

    const required = getRequiredAxisNameSpace(
      name,
      resolveFontSize(axis, context.fontSize),
      resolveNameGap(axis, context.nameGap)
    )
    const location = axis.nameLocation || 'end'

    if (location === 'start') needLeft = Math.max(needLeft, required)
    else if (location === 'end') needRight = Math.max(needRight, required)
  })

  if (!needRight && !needLeft) return option

  const padding = normalizePadding(option.padding || option.chartPadding)
  const chartWidth = extra?.chartWidth && extra.chartWidth > 0 ? extra.chartWidth : 0
  let changed = false

  if (needRight) changed = raisePadding(padding, 1, needRight, chartWidth) || changed
  if (needLeft) changed = raisePadding(padding, 3, needLeft, chartWidth) || changed

  if (changed) option.padding = padding

  return option
}
