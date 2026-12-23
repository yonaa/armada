import { describe, expect, it } from 'vitest'
import { DEMO_NOW, generateLibrary, maintenanceSchedule, planHeadline, repairQueue, resolveScope } from '@/entities/readiness'

const library = generateLibrary()
const everywhere = resolveScope(library, 'all')

describe('plan selectors', () => {
  it('schedule only holds maintenance due within the window, in date order, grouped by week', () => {
    const weeks = maintenanceSchedule(library, everywhere, DEMO_NOW, 60)
    const items = weeks.flatMap((week) => week.items)

    expect(items.every((item) => item.daysUntil <= 60)).toBe(true)
    expect(items.map((item) => item.daysUntil)).toEqual([...items.map((item) => item.daysUntil)].sort((first, second) => first - second))
    expect(weeks.every((week) => week.items.every((item) => Math.floor(item.daysUntil / 7) === week.index))).toBe(true)
    expect(weeks[0].label).toMatch(/^Pekan ke-\d+ · /)
  })

  it('a longer window never shows fewer items', () => {
    const size = (days: number) => maintenanceSchedule(library, everywhere, DEMO_NOW, days).flatMap((week) => week.items).length

    expect(size(30)).toBeLessThanOrEqual(size(60))
    expect(size(60)).toBeLessThanOrEqual(size(90))
  })

  it('repair queue covers every not-ready asset with a reason, biggest reason first', () => {
    const queue = repairQueue(library, everywhere, DEMO_NOW)
    const notReady = library.assets.filter((asset) => asset.status !== 'siap' && asset.reason).length

    expect(queue.reduce((sum, group) => sum + group.count, 0)).toBe(notReady)
    expect(queue.map((group) => group.count)).toEqual([...queue.map((group) => group.count)].sort((first, second) => second - first))
    expect(queue.every((group) => group.byCategory.reduce((sum, entry) => sum + entry.count, 0) === group.count)).toBe(true)
  })

  it('headline states the window and the waiting assets', () => {
    const weeks = maintenanceSchedule(library, everywhere, DEMO_NOW, 30)
    const headline = planHeadline(weeks, repairQueue(library, everywhere, DEMO_NOW), 30, 'semua wilayah')

    expect(headline.sentence).toMatch(/^\d+ alat di semua wilayah dijadwalkan perawatan dalam 30 hari ke depan\.$/)
    expect(headline.detail).toMatch(/^\d+ alat lain sedang tidak siap: /)
    expect(planHeadline([], [], 30, 'X').detail).toBe('Tidak ada alat yang menunggu perbaikan.')
  })
})
