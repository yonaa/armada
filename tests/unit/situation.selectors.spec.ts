import { describe, expect, it } from 'vitest'
import { DEMO_NOW, actionItems, regionBoards, generateLibrary, groupByDay, readinessRecord, recentEvents, resolveScope, situationHeadline } from '@/entities/readiness'
import { hoursBetween } from '@/shared/lib/date'

const library = generateLibrary()
const everywhere = resolveScope(library, 'all')

describe('situation selectors', () => {
  it('one board per region; boards add up to all assets and all actions', () => {
    const boards = regionBoards(library, everywhere, DEMO_NOW)

    expect(boards).toHaveLength(3)
    expect(boards.reduce((sum, board) => sum + board.overall.total, 0)).toBe(library.assets.length)
    expect(boards.reduce((sum, board) => sum + board.actionCount, 0)).toBe(actionItems(library, everywhere, DEMO_NOW).length)
    expect(boards.flatMap((board) => board.staleDepots.map((depot) => depot.code)).sort()).toEqual(['PDG', 'SRG'])
  })

  it('a depot scope gives one board limited to that depot', () => {
    const boards = regionBoards(library, resolveScope(library, 'depot-smg'), DEMO_NOW)

    expect(boards).toHaveLength(1)
    expect(boards[0].overall.total).toBe(library.assets.filter((asset) => asset.depotId === 'depot-smg').length)
  })

  it('events are assets that went down in the last 7 days, newest first, grouped by day', () => {
    const days = recentEvents(library, everywhere, DEMO_NOW)
    const events = days.flatMap((day) => day.events)

    expect(events.length).toBeGreaterThan(0)
    expect(events.every((event) => hoursBetween(event.at, DEMO_NOW) < 7 * 24)).toBe(true)
    expect(events.map((event) => event.at)).toEqual([...events.map((event) => event.at)].sort().reverse())
    expect(new Set(days.map((day) => day.label)).size).toBe(days.length)
  })

  it('the record covers a longer window, mixes the three kinds and is newest first', () => {
    const month = readinessRecord(library, everywhere, DEMO_NOW, 30)
    const halfYear = readinessRecord(library, everywhere, DEMO_NOW, 180)

    expect(halfYear.length).toBeGreaterThan(month.length)
    expect(new Set(month.map((event) => event.kind))).toEqual(new Set(['tidak-siap', 'perawatan', 'laporan']))
    expect(month.every((event) => hoursBetween(event.at, DEMO_NOW) < 30 * 24)).toBe(true)
    expect(month.map((event) => event.at)).toEqual([...month.map((event) => event.at)].sort().reverse())
    expect(month.filter((event) => event.kind === 'laporan')).toHaveLength(library.depots.length)
    expect(month.filter((event) => event.kind !== 'laporan').every((event) => event.category && event.target.kind === 'asset')).toBe(true)
  })

  it('the record respects the scope and groups by day', () => {
    const record = readinessRecord(library, resolveScope(library, 'depot-smg'), DEMO_NOW, 90)
    const days = groupByDay(record)

    expect(record.every((event) => event.target.id === 'depot-smg' || library.assets.find((asset) => asset.id === event.target.id)?.depotId === 'depot-smg')).toBe(true)
    expect(days.flatMap((day) => day.events)).toHaveLength(record.length)
  })

  it('the situation headline mentions late reports only when there are any', () => {
    expect(situationHeadline(3, 0, 'Depo Semarang')).toBe('3 hal perlu tindakan di Depo Semarang.')
    expect(situationHeadline(12, 2, 'semua wilayah')).toBe('12 hal perlu tindakan di semua wilayah, 2 laporan depo belum masuk.')
  })
})
