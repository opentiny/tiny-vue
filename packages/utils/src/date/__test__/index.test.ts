import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  isLeapYear,
  toDate,
  format,
  getDateWithNewTimezone,
  toDateStr,
  getWeekOfFirstDay,
  getLocalTimezone,
  getStrTimezone
} from '../index'

describe('日期工具函数测试', () => {
  describe('isLeapYear', () => {
    it('应该正确判断闰年', () => {
      expect(isLeapYear(2000)).toBe(true)
      expect(isLeapYear(2020)).toBe(true)
      expect(isLeapYear(2100)).toBe(false)
      expect(isLeapYear(2023)).toBe(false)
    })
  })

  describe('toDate', () => {
    it('应该正确解析日期字符串', () => {
      const date = toDate('2024-03-18', 'yyyy-MM-dd')
      expect(date).toBeInstanceOf(Date)
      expect(date?.getFullYear()).toBe(2024)
      expect(date?.getMonth()).toBe(2) // 月份从0开始
      expect(date?.getDate()).toBe(18)
    })

    it('应该处理不同的日期格式', () => {
      const date1 = toDate('2024/03/18', 'yyyy/MM/dd')
      const date2 = toDate('03/18/2024', 'MM/dd/yyyy')
      expect(date1?.getTime()).toBe(date2?.getTime())
    })

    it('should parse ISO datetime with T separator and no timezone', () => {
      const date = toDate('2024-03-20T22:38:41.800')
      expect(date).toBeInstanceOf(Date)
      expect(format(date as Date, 'yyyy-MM-dd hh:mm:ss')).toBe('2024-03-20 22:38:41')
      expect(toDateStr('2024-03-20T22:38:41.800', 'yyyy-MM-dd hh:mm:ss')).toBe('2024-03-20 22:38:41')
    })

    describe('ISO datetime with an explicit timezone across daylight-saving changes', () => {
      let originalTimezone: string | undefined

      beforeEach(() => {
        originalTimezone = process.env.TZ
        process.env.TZ = 'America/New_York'
      })

      afterEach(() => {
        if (originalTimezone === undefined) {
          delete process.env.TZ
        } else {
          process.env.TZ = originalTimezone
        }
      })

      it('uses native daylight-saving transitions for the fixture', () => {
        expect(new Date('2026-03-08T06:00:00Z').getTimezoneOffset()).toBe(300)
        expect(new Date('2026-03-08T08:00:00Z').getTimezoneOffset()).toBe(240)
        expect(new Date('2026-11-01T04:00:00Z').getTimezoneOffset()).toBe(240)
        expect(new Date('2026-11-01T07:00:00Z').getTimezoneOffset()).toBe(300)
      })

      it.each([
        ['2026-03-08T08:00:00Z', '2026-03-08T08:00:00.000Z'],
        ['2026-11-01T07:00:00Z', '2026-11-01T07:00:00.000Z'],
        ['2026-03-08T03:00:00-05:00', '2026-03-08T08:00:00.000Z'],
        ['2026-11-01T02:00:00-05:00', '2026-11-01T07:00:00.000Z'],
        ['2026-03-08T13:45:00+05:45', '2026-03-08T08:00:00.000Z'],
        ['2026-11-01T12:30:00+0530', '2026-11-01T07:00:00.000Z'],
        ['2026-03-08T08:12:34.123Z', '2026-03-08T08:12:34.123Z'],
        ['2026-11-01T02:00:00-0500', '2026-11-01T07:00:00.000Z']
      ])('preserves the instant represented by %s', (value, expected) => {
        expect(toDate(value)?.toISOString()).toBe(expected)
      })

      it.each([
        ['2026-01-15T12:00:00Z', '2026-01-15T12:00:00.000Z'],
        ['2026-03-08T06:30:00Z', '2026-03-08T06:30:00.000Z'],
        ['2026-11-01T04:30:00Z', '2026-11-01T04:30:00.000Z'],
        ['2026-03-08T06:30:00+05:30', '2026-03-08T01:00:00.000Z']
      ])('retains explicit timezone parsing outside the transition: %s', (value, expected) => {
        expect(toDate(value)?.toISOString()).toBe(expected)
      })

      it('formats the correct local time through toDateStr', () => {
        expect(toDateStr('2026-03-08T08:00:00Z', 'yyyy-MM-dd hh:mm:ss')).toBe('2026-03-08 04:00:00')
        expect(toDateStr('2026-11-01T07:00:00Z', 'yyyy-MM-dd hh:mm:ss')).toBe('2026-11-01 02:00:00')
      })

      it('retains local parsing when the input has no timezone', () => {
        expect(toDate('2026-03-08T03:00:00')?.getTime()).toBe(new Date(2026, 2, 8, 3).getTime())
        expect(toDate('2026-11-01T03:00:00')?.getTime()).toBe(new Date(2026, 10, 1, 3).getTime())
        expect(toDate('2026-03-08T03:00:00.123')?.getTime()).toBe(new Date(2026, 2, 8, 3, 0, 0, 123).getTime())
        expect(toDate('2026-11-01 03:00:00.456')?.getTime()).toBe(new Date(2026, 10, 1, 3, 0, 0, 456).getTime())
      })

      it('continues to reject invalid calendar dates and unsupported offsets', () => {
        expect(toDate('2026-02-30T08:00:00Z')).toBeUndefined()
        expect(toDate('2026-03-08T08:00:00+15:00')).toBeUndefined()
      })
    })
  })

  describe('format', () => {
    it('应该正确格式化日期', () => {
      const date = new Date(2024, 2, 18, 12, 30, 45)
      expect(format(date, 'yyyy/MM/dd')).toBe('2024/03/18')
      expect(format(date, 'yyyy年MM月dd日')).toBe('2024年03月18日')
    })
  })

  describe('getDateWithNewTimezone', () => {
    it('应该正确处理时区转换', () => {
      const date = new Date(2024, 2, 18, 12, 0)
      const newDate = getDateWithNewTimezone(date, 8, 0)
      expect(newDate?.getHours()).toBe(4) // 从UTC+8转换到UTC+0
    })
  })

  describe('toDateStr', () => {
    it('应该正确转换日期字符串', () => {
      const date = new Date(2024, 2, 18, 12, 30)
      expect(toDateStr(date, 'yyyy/MM/dd hh:mm')).toBe('2024/03/18 12:30')
    })
  })

  describe('getWeekOfFirstDay', () => {
    it('应该正确获取周的第一天', () => {
      const date = new Date(2024, 2, 18) // 2024-03-18 是周一
      const weekStart = getWeekOfFirstDay(date)
      expect(weekStart.getDate()).toBe(18)
    })

    it('应该正确处理周日为第一天的情况', () => {
      const date = new Date(2024, 2, 18)
      const weekStart = getWeekOfFirstDay(date, true)
      expect(weekStart.getDate()).toBe(17) // 2024-03-17 是周日
    })
  })

  describe('getLocalTimezone', () => {
    it('应该返回本地时区', () => {
      const timezone = getLocalTimezone()
      expect(typeof timezone).toBe('number')
    })
  })

  describe('getStrTimezone', () => {
    it('应该正确解析时区字符串', () => {
      expect(getStrTimezone('+08:00')).toBe(8)
      expect(getStrTimezone('-05:00')).toBe(-5)
    })

    it('应该处理数字类型的时区', () => {
      expect(getStrTimezone(8)).toBe(8)
      expect(getStrTimezone(-5)).toBe(-5)
    })
  })
})
