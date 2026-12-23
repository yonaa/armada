import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

/**
 * Bottom drawer over the map; the tab bar is the drag handle.
 * Offset = drawer top inside the page box. Snaps: expanded (0), default (under the map), collapsed (only the handle shows).
 */
export type DrawerSnap = 'expanded' | 'default' | 'collapsed'

const SNAP_ORDER: DrawerSnap[] = ['expanded', 'default', 'collapsed']

/** Pixels a press must travel before it counts as a drag (keeps tab clicks working). */
const DRAG_THRESHOLD = 6

/** Pixels per millisecond that count as a flick. */
const FLICK_VELOCITY = 0.4

export function useDrawer(page: Ref<HTMLElement | undefined>, handle: Ref<HTMLElement | undefined>, defaultTop: () => number) {
  const snap = ref<DrawerSnap>('default')
  const positions = ref<Record<DrawerSnap, number>>({ expanded: 0, default: 0, collapsed: 0 })
  const dragOffset = ref<number | null>(null)
  const offset = computed(() => dragOffset.value ?? positions.value[snap.value])

  function measure() {
    const pageHeight = page.value?.clientHeight ?? 0
    const collapsed = pageHeight - (handle.value?.offsetHeight ?? 0)

    positions.value = { expanded: 0, default: Math.min(defaultTop(), collapsed), collapsed }
  }

  let resizeObserver: ResizeObserver | undefined

  onMounted(() => {
    measure()
    resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(page.value!)
  })

  onBeforeUnmount(() => resizeObserver?.disconnect())

  /** Bottom edge the map fills to: grows at once (drawer covers it), shrinks only after the slide ends (no blank strip). */
  const mapBottom = ref(0)
  let shrinkTimer: ReturnType<typeof setTimeout> | undefined

  watch(
    [offset, positions],
    () => {
      const wanted = Math.max(offset.value, positions.value.default)

      clearTimeout(shrinkTimer)

      if (wanted >= mapBottom.value) {
        mapBottom.value = wanted
      } else if (dragOffset.value === null) {
        shrinkTimer = setTimeout(() => (mapBottom.value = wanted), 320)
      }
    },
    { immediate: true },
  )

  let startY = 0
  let startOffset = 0
  let lastSample = { y: 0, time: 0 }
  let previousSample = lastSample
  let activePointerId = -1
  let hasMoved = false

  function onPointerdown(event: PointerEvent) {
    if (event.button) {
      return
    }

    activePointerId = event.pointerId
    startY = event.clientY
    startOffset = offset.value
    hasMoved = false
    lastSample = previousSample = { y: event.clientY, time: event.timeStamp }
  }

  function onPointermove(event: PointerEvent) {
    if (event.pointerId !== activePointerId) {
      return
    }

    if (!hasMoved && Math.abs(event.clientY - startY) < DRAG_THRESHOLD) {
      return
    }

    if (!hasMoved) {
      hasMoved = true
      ;(event.currentTarget as HTMLElement).setPointerCapture(activePointerId)
    }

    previousSample = lastSample
    lastSample = { y: event.clientY, time: event.timeStamp }
    dragOffset.value = Math.min(Math.max(startOffset + event.clientY - startY, 0), positions.value.collapsed)
  }

  function onPointerup(event: PointerEvent) {
    if (event.pointerId !== activePointerId) {
      return
    }

    activePointerId = -1

    if (dragOffset.value === null) {
      return
    }

    const current = dragOffset.value
    const velocity = (lastSample.y - previousSample.y) / Math.max(lastSample.time - previousSample.time, 1)
    const candidates = SNAP_ORDER.map((snapName) => [snapName, positions.value[snapName]] as const)

    let next = candidates.reduce((closest, candidate) =>
      Math.abs(candidate[1] - current) < Math.abs(closest[1] - current) ? candidate : closest,
    )

    if (Math.abs(velocity) > FLICK_VELOCITY && event.type === 'pointerup') {
      const ahead = candidates.filter(([, position]) => (velocity > 0 ? position > current : position < current))

      if (ahead.length) {
        next = velocity > 0 ? ahead[0] : ahead[ahead.length - 1]
      }
    }

    snap.value = next[0]
    dragOffset.value = null
  }

  /** A drag must not also click the tab under the finger. */
  function onClickCapture(event: MouseEvent) {
    if (hasMoved) {
      event.stopPropagation()
      event.preventDefault()
      hasMoved = false
    }
  }

  /** collapsed → default → expanded → collapsed */
  function cycle() {
    snap.value = SNAP_ORDER[(SNAP_ORDER.indexOf(snap.value) + 2) % 3]
  }

  return {
    snap,
    positions,
    offset,
    isDragging: computed(() => dragOffset.value !== null),
    mapBottom,
    cycle,
    onPointerdown,
    onPointermove,
    onPointerup,
    onClickCapture,
  }
}
