import L from 'leaflet'
import type { FeatureCollection } from 'geojson'
import region from './region.geo.json'

/**
 * Depot map drawn from bundled country outlines (Natural Earth 1:10m, public domain, clipped to the region).
 * No tile server: it cannot be blocked, rate-limited or ask for an API key, and it works offline.
 */
export const HOME_COUNTRY = 'IDN'

/** Area the map may pan within (south-west, north-east). */
export const REGION_BOUNDS: L.LatLngTuple[] = [[-15, 88], [12, 146]]

/** Main island names, placed over each island's middle; they never block a pin (not interactive). */
export const ISLAND_LABELS: [string, L.LatLngTuple][] = [
  ['Sumatera', [-2.4, 103.2]],
  ['Jawa', [-7.45, 112.9]],
  ['Kalimantan', [0.6, 113.6]],
  ['Sulawesi', [-2.3, 120.4]],
  ['Nusa Tenggara', [-8.9, 119.4]],
  ['Maluku', [-1.2, 128.2]],
  ['Papua', [-2.9, 136.6]],
]

export function addBaseLayer(map: L.Map): L.GeoJSON {
  map.setMaxBounds(L.latLngBounds(REGION_BOUNDS).pad(0.1))
  map.setMinZoom(3)
  map.setMaxZoom(10) // marker clustering needs a max zoom; tiles used to supply it

  map.createPane('islandLabels').style.zIndex = '450' // above land, below pins

  for (const [name, position] of ISLAND_LABELS) {
    L.marker(position, { pane: 'islandLabels', interactive: false, keyboard: false, icon: L.divIcon({ className: 'island-label', html: `<span>${name}</span>`, iconSize: [0, 0] }) }).addTo(map)
  }

  return L.geoJSON(region as FeatureCollection, {
    interactive: false,
    // colours come from CSS (.land in MapPanel), so they follow the theme without redrawing
    style: (feature) => {
      const home = feature?.properties?.ADM0_A3 === HOME_COUNTRY

      return { className: home ? 'land land-home' : 'land', weight: home ? 1 : 0.6, fillOpacity: 1 }
    },
  }).addTo(map)
}
