// 与 @opentiny/huicharts 默认轴名称一致：nameGap 8、字号 12。末端名称画在轴线外侧，需计入右侧留白。
const DEFAULT_NAME_GAP = 8
const DEFAULT_FONT_SIZE = 12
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

interface ChartOption {
  padding?: PaddingValue[]
  chartPadding?: PaddingValue[]
  xAxis?: AxisOption | AxisOption[] | string
  xAxisName?: string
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

export function getRequiredAxisNameSpace(
  name: string,
  fontSize = DEFAULT_FONT_SIZE,
  nameGap = DEFAULT_NAME_GAP
): number {
  return Math.ceil(nameGap + measureAxisNameWidth(name, fontSize) + NAME_EDGE_GAP)
}

function toAxisList(xAxis: ChartOption['xAxis']): AxisOption[] {
  if (Array.isArray(xAxis)) {
    return xAxis.filter((item) => Boolean(item) && typeof item === 'object')
  }

  if (xAxis && typeof xAxis === 'object') return [xAxis]

  return []
}

function resolveFontSize(axis: AxisOption): number {
  const raw = axis.nameTextStyle?.fontSize

  if (typeof raw === 'number' && raw > 0) return raw

  if (typeof raw === 'string') {
    const parsed = parseFloat(raw)

    if (parsed > 0) return parsed
  }

  return DEFAULT_FONT_SIZE
}

function resolveNameGap(axis: AxisOption): number {
  if (axis.nameGap == null || axis.nameGap === '') return DEFAULT_NAME_GAP

  const gap = Number(axis.nameGap)

  return Number.isFinite(gap) ? gap : DEFAULT_NAME_GAP
}

function normalizePadding(padding?: PaddingValue[]): PaddingValue[] {
  if (!Array.isArray(padding) || padding.length === 0) return [...DEFAULT_PADDING]
  if (padding.length === 1) return [padding[0], DEFAULT_PADDING[1], padding[0], DEFAULT_PADDING[3]]
  if (padding.length === 2) return [padding[0], padding[1], padding[0], padding[1]]
  if (padding.length === 3) return [padding[0], padding[1], padding[2], padding[1]]

  return [padding[0], padding[1], padding[2], padding[3]]
}

function readPaddingNumber(value: PaddingValue | undefined): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value.trim())) return Number(value)

  return null
}

export function reserveXAxisNameSpace<T extends ChartOption>(option: T): T {
  if (!option || typeof option !== 'object') return option

  const axes = toAxisList(option.xAxis)

  if (!axes.length && option.xAxisName) axes.push({})
  if (!axes.length) return option

  let needRight = 0
  let needLeft = 0

  axes.forEach((axis) => {
    const name = option.xAxisName || axis.name

    if (!name) return

    const location = axis.nameLocation || 'end'
    const required = getRequiredAxisNameSpace(String(name), resolveFontSize(axis), resolveNameGap(axis))

    if (location === 'start') needLeft = Math.max(needLeft, required)
    else if (location === 'end') needRight = Math.max(needRight, required)
  })

  if (!needRight && !needLeft) return option

  const padding = normalizePadding(option.padding || option.chartPadding)
  let changed = false

  if (needRight) {
    const right = readPaddingNumber(padding[1])

    if (right != null && right < needRight) {
      padding[1] = needRight
      changed = true
    }
  }

  if (needLeft) {
    const left = readPaddingNumber(padding[3])

    if (left != null && left < needLeft) {
      padding[3] = needLeft
      changed = true
    }
  }

  if (changed) option.padding = padding

  return option
}
