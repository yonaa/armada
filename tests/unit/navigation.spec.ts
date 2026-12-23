import { describe, expect, it } from 'vitest'
import { ROUTES } from '@/app/routes'
import { NAVIGATION, navigationLabel } from '@/shared/config'

describe('navigation', () => {
  it('every sidebar item has a route and every route has a sidebar item', () => {
    const paths = NAVIGATION.flat().map((item) => item.path)

    expect(paths.sort()).toEqual(Object.keys(ROUTES).sort())
  })

  it('labels the document title, falling back to Armada', () => {
    expect(navigationLabel('rencana-kerja')).toBe('Rencana kerja')
    expect(navigationLabel('unknown')).toBe('Semua armada')
  })
})
