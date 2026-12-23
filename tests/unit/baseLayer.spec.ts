import { describe, expect, it } from 'vitest'
import L from 'leaflet'
import { addBaseLayer, HOME_COUNTRY, ISLAND_LABELS } from '@/widgets/map-panel/lib/baseLayer'
import region from '@/widgets/map-panel/lib/region.geo.json'

describe('addBaseLayer', () => {
  const makeMap = () => L.map(document.createElement('div')).setView([-2, 118], 4)

  it('draws the bundled outlines without any tile server', () => {
    const map = makeMap()
    addBaseLayer(map)
    const kinds: string[] = []
    map.eachLayer((layer) => kinds.push(layer instanceof L.TileLayer ? 'tile' : 'other'))

    expect(kinds).not.toContain('tile')
    expect(kinds.length).toBeGreaterThan(1)
  })

  it('includes the home country and stays small enough to bundle', () => {
    const codes = region.features.map((feature) => feature.properties.ADM0_A3)

    expect(codes).toContain(HOME_COUNTRY)
    expect(JSON.stringify(region).length).toBeLessThan(120_000)
  })

  it('labels the main islands without making them clickable', () => {
    const map = makeMap()
    addBaseLayer(map)
    const labels: L.Marker[] = []
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        labels.push(layer)
      }
    })

    expect(labels).toHaveLength(ISLAND_LABELS.length)
    expect(labels.every((label) => label.options.interactive === false)).toBe(true)
  })

  it('keeps panning inside the region', () => {
    const map = makeMap()
    addBaseLayer(map)

    expect(map.options.maxBounds).toBeDefined()
    expect(map.getMinZoom()).toBe(3)
    expect(map.getMaxZoom()).toBe(10)
  })
})
