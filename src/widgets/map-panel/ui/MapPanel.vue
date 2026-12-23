<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import L from 'leaflet'
import 'leaflet.markercluster'
import { Map as MapIcon, Search } from 'lucide-vue-next'
import { mapPins, useReadinessStore, type MapLayer, type MapPin } from '@/entities/readiness'
import { addBaseLayer } from '../lib/baseLayer'

/**
 * Leaflet map (bundled country outlines, no tile server) with clustered pins from the readiness library. Tapping a pin opens its detail.
 * Height comes from the page drawer; Leaflet is re-measured when it changes.
 */
const props = defineProps<{ height: number }>()

const readinessStore = useReadinessStore()
const { data } = storeToRefs(readinessStore)

const layers: { id: MapLayer; label: string; noun: string }[] = [
  { id: 'depo', label: 'Depo', noun: 'Depo' },
  { id: 'divisi', label: 'Divisi', noun: 'Divisi' },
]

const classMeaning: Record<string, string> = { A: 'utama', B: 'menengah', C: 'kecil' }
const classColor: Record<string, string> = { A: 'var(--pin-a)', B: 'var(--pin-b)', C: 'var(--pin-c)' }

const layer = ref<MapLayer>('depo')
const query = ref('')
const mapElement = ref<HTMLElement>()
const pins = computed(() => mapPins(data.value, layer.value))
const layerNoun = computed(() => layers.find((candidate) => candidate.id === layer.value)!.noun)

let map: L.Map | undefined
let cluster: L.MarkerClusterGroup | undefined
const markers = new Map<string, L.Marker>()

function pinIcon(pin: MapPin) {
  return L.divIcon({
    className: '',
    iconSize: [24, 24],
    html: `<span class="pin" style="background:${classColor[pin.pinClass]}">${pin.pinClass}</span>`,
  })
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`)
}

function draw() {
  if (!map) {
    return
  }

  cluster?.remove()
  markers.clear()

  const noun = layerNoun.value

  cluster = L.markerClusterGroup({
    showCoverageOnHover: false,
    maxClusterRadius: 50,
    iconCreateFunction: (group) =>
      L.divIcon({ className: '', iconSize: [72, 28], html: `<span class="cluster">${group.getChildCount()} ${noun}</span>` }),
  })

  for (const pin of pins.value) {
    const marker = L.marker([pin.latitude, pin.longitude], { icon: pinIcon(pin), title: pin.name })
      .bindTooltip(`<b>${escapeHtml(pin.name)}</b><br>${escapeHtml(pin.description)}`)
      .on('click', () => readinessStore.select(pin.target))

    markers.set(pin.id, marker)
    cluster.addLayer(marker)
  }

  map.addLayer(cluster)
}

function find() {
  const text = query.value.trim().toLowerCase()

  if (!text) {
    return
  }

  const pin = pins.value.find((candidate) => candidate.name.toLowerCase().includes(text))
  const marker = pin && markers.get(pin.id)

  if (pin && marker) {
    cluster?.zoomToShowLayer(marker, () => marker.openTooltip())
    readinessStore.select(pin.target)
  }
}

onMounted(() => {
  map = L.map(mapElement.value!, { zoomControl: false, scrollWheelZoom: false, zoomSnap: 0.25 }).fitBounds([[6, 95], [-11, 141]])
  addBaseLayer(map)
  L.control.zoom({ position: 'bottomright' }).addTo(map)
  draw()
})

onBeforeUnmount(() => map?.remove())

watch(pins, draw)

watch(
  () => props.height,
  async () => {
    await nextTick()
    map?.invalidateSize({ pan: false })
  },
)
</script>

<template>
  <section class="bg-ui-base">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 md:px-6">
      <span class="flex items-center gap-2 text-sm font-medium text-ui-hi"><MapIcon :size="16" /> Peta sebaran</span>
      <div class="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto" role="tablist" aria-label="Lapisan peta">
        <button
          v-for="candidate in layers"
          :key="candidate.id"
          type="button"
          role="tab"
          :aria-selected="layer === candidate.id"
          class="min-h-8 shrink-0 whitespace-nowrap rounded border px-3 text-xs font-bold"
          :class="layer === candidate.id ? 'border-transparent bg-ui-primary/15 text-ui-primary-ink' : 'border-transparent text-ui-muted hover:text-ui-hi'"
          @click="layer = candidate.id"
        >
          {{ candidate.label }}
        </button>
      </div>
    </div>
    <div data-map class="relative" :style="{ height: `${height}px` }">
      <div ref="mapElement" class="h-full w-full" />
      <form class="absolute left-3 top-3 z-[500] flex h-10 w-[calc(100%-24px)] max-w-[300px] items-center searchbox gap-2 px-3" role="search" @submit.prevent="find">
        <Search :size="16" class="text-ui-muted" />
        <input
          v-model="query"
          list="pin-names"
          class="w-full bg-transparent text-base text-ui-hi outline-none placeholder:text-ui-dimmed md:text-sm"
          :placeholder="`Cari ${layerNoun}`"
          :aria-label="`Cari ${layerNoun}`"
          @change="find"
        />
        <datalist id="pin-names"><option v-for="pin in pins" :key="pin.id" :value="pin.name" /></datalist>
      </form>
      <div class="absolute bottom-3 left-3 z-[500] flex flex-wrap gap-x-3 gap-y-1 rounded border border-ui-border-accented bg-ui-bg px-3 py-1.5 text-xs text-ui-text" aria-label="Keterangan peta">
        <span v-for="pinClass in ['A', 'B', 'C']" :key="pinClass" class="flex items-center gap-1">
          <span class="pin pin-legend" :style="{ background: classColor[pinClass] }">{{ pinClass }}</span>
          {{ classMeaning[pinClass] }}
        </span>
      </div>
    </div>
  </section>
</template>

<style>
:root { --pin-a: rgb(43 123 119); --pin-b: rgb(132 65 165); --pin-c: rgb(12 94 176); } /* same in both themes: white letters must stay readable */
.pin { display: grid; place-items: center; width: 24px; height: 24px; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3); color: #fff; font: 700 12px/1 'Libre Franklin', sans-serif; }
.pin-legend { width: 18px; height: 18px; border-width: 1px; }
.cluster { display: grid; place-items: center; min-width: 44px; width: fit-content; margin: 0 auto; padding: 0 9px; height: 28px; border-radius: 14px; background: rgb(var(--ui-bg)); border: 2px solid rgb(var(--ui-primary)); color: rgb(var(--ui-text-highlighted)); font: 700 12px 'Libre Franklin', sans-serif; white-space: nowrap; }
.leaflet-container { font-family: 'Libre Franklin', sans-serif; }
.leaflet-bar a { font: 700 20px/28px 'Libre Franklin', sans-serif !important; text-indent: 0; }
.leaflet-container .leaflet-control-attribution { padding: 2px 8px; border-top-left-radius: var(--ui-radius); background: rgb(var(--ui-bg)); color: rgb(var(--ui-text-muted)); font-size: 12px; }
.leaflet-container .leaflet-control-attribution a { color: rgb(var(--ui-text)); }
[data-map] .leaflet-container { background: rgb(var(--map-sea)); }
.land { stroke: rgb(var(--map-coast)); fill: rgb(var(--map-abroad)); }
.land-home { fill: rgb(var(--map-land)); }
.leaflet-tooltip { background: rgb(var(--ui-bg)); border-color: rgb(var(--ui-border-accented)); color: rgb(var(--ui-text)); }
.leaflet-tooltip b { color: rgb(var(--ui-text-highlighted)); }
.leaflet-tooltip-left::before { border-left-color: rgb(var(--ui-border-accented)); }
.leaflet-tooltip-right::before { border-right-color: rgb(var(--ui-border-accented)); }
.leaflet-bar a, .leaflet-bar a:hover { background: rgb(var(--ui-bg)); border-color: rgb(var(--ui-border-accented)); color: rgb(var(--ui-text-highlighted)); }
.leaflet-bar a.leaflet-disabled { background: rgb(var(--ui-bg-elevated)); color: rgb(var(--ui-text-dimmed)); }
.leaflet-bar, .leaflet-bar a, .leaflet-tooltip { border-radius: var(--ui-radius) !important; }
.leaflet-bar { overflow: hidden; border: 1px solid rgb(var(--ui-border-accented)) !important; }
.leaflet-bar a { border-radius: 0 !important; }
.leaflet-marker-icon:focus-visible { border-radius: 14px; }
.leaflet-tooltip { padding: 8px 12px; }
.leaflet-control-zoom { margin-bottom: 36px !important; }
.island-label span { position: absolute; white-space: nowrap; transform: translate(-50%, -50%); font: 500 12px 'Libre Franklin', sans-serif; color: rgb(var(--map-label)); pointer-events: none; }
</style>
