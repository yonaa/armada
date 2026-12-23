import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { DEMO_NOW } from '../model/library.data'
import type { Asset, EntityReference, NotReadyReason, ReadinessLibrary, ReportReminder, Scope } from '../model/readiness.model'
import {
  ALL_SCOPE,
  actionItems,
  vehicleGroups,
  vehicleHeadline,
  categorySummaries,
  countReady,
  isReportStale,
  resolveScope,
  scopedAssets,
} from '../model/readiness.selectors'
import { ReadinessService } from '../service/readiness.service'

const EMPTY_LIBRARY: ReadinessLibrary = {
  generatedAt: DEMO_NOW,
  regions: [],
  depots: [],
  vehicleTypes: [],
  units: [],
  assets: [],
  crew: [],
  facilities: [],
  accounts: [],
  tripPlans: [],
  cancelledTrips: [],
}

export interface AssetReport {
  assetId: string
  status: Asset['status']
  reason: NotReadyReason | null
}

export interface SubmittedReport {
  depotId: string
  at: string
  changedCount: number
  previousLastReportAt: string
  previousAssets: Asset[]
}

export const useReadinessStore = defineStore('readiness', () => {
  const isLoading = ref(false)
  const errorMessage = ref<string | null>(null)
  const library = ref<ReadinessLibrary | null>(null)
  const now = ref(DEMO_NOW)
  const scope = ref<Scope>(ALL_SCOPE)
  const selected = ref<EntityReference | null>(null)
  const reminders = ref<ReportReminder[]>([])
  const lastReport = ref<SubmittedReport | null>(null)

  /**
   * Loads the readiness library; keeps the last good copy if a reload fails.
   */
  async function fetchLibrary() {
    isLoading.value = true
    errorMessage.value = null

    try {
      library.value = await ReadinessService.getLibrary()
    } catch {
      errorMessage.value = 'Data gagal dimuat. Periksa koneksi, lalu coba lagi.'
    } finally {
      isLoading.value = false
    }
  }

  function setScope(nextScope: Scope) {
    scope.value = nextScope
  }

  /** Regions filter the page; depots, units and assets open the detail panel. */
  function select(reference: EntityReference) {
    if (reference.kind === 'region') {
      setScope(reference.id)

      return
    }

    selected.value = reference
  }

  function clearSelection() {
    selected.value = null
  }

  function sendReminder(depotId: string) {
    reminders.value.push({ id: crypto.randomUUID(), depotId, sentAt: now.value })
  }

  function hasReminder(depotId: string) {
    return reminders.value.some((reminder) => reminder.depotId === depotId)
  }

  /**
   * Operator daily report: applies the status of each asset and stamps the depot report time. Keeps a copy for undo.
   */
  function submitReport(depotId: string, reports: AssetReport[]) {
    const depot = library.value?.depots.find((candidate) => candidate.id === depotId)

    if (!library.value || !depot) {
      return
    }

    const previousAssets: Asset[] = []

    for (const report of reports) {
      const asset = library.value.assets.find((candidate) => candidate.id === report.assetId)

      if (!asset || (asset.status === report.status && asset.reason === report.reason)) {
        continue
      }

      previousAssets.push({ ...asset })
      asset.notReadySince = report.status === 'siap' ? null : asset.status === 'siap' ? now.value : asset.notReadySince
      asset.status = report.status
      asset.reason = report.status === 'siap' ? null : report.reason
    }

    lastReport.value = { depotId, at: now.value, changedCount: previousAssets.length, previousLastReportAt: depot.lastReportAt, previousAssets }
    depot.lastReportAt = now.value
  }

  function toggleAccount(accountId: string) {
    const account = library.value?.accounts.find((candidate) => candidate.id === accountId)

    if (account) {
      account.isActive = !account.isActive
    }
  }

  function undoLastReport() {
    const report = lastReport.value

    if (!library.value || !report) {
      return
    }

    for (const previous of report.previousAssets) {
      const asset = library.value.assets.find((candidate) => candidate.id === previous.id)

      if (asset) {
        Object.assign(asset, previous)
      }
    }

    const depot = library.value.depots.find((candidate) => candidate.id === report.depotId)

    if (depot) {
      depot.lastReportAt = report.previousLastReportAt
    }

    lastReport.value = null
  }

  const data = computed(() => library.value ?? EMPTY_LIBRARY)
  const scopeContext = computed(() => resolveScope(data.value, scope.value))

  const scopeOptions = computed(() => [
    { value: ALL_SCOPE, label: 'Semua wilayah', description: `${data.value.depots.length} depo` },
    ...data.value.regions.map((region) => ({
      value: region.id,
      label: region.name,
      description: `${data.value.depots.filter((depot) => depot.regionId === region.id).length} depo`,
    })),
    ...data.value.depots.map((depot) => ({ value: depot.id, label: depot.name, description: depot.city })),
  ])

  const vehicle = computed(() => vehicleGroups(data.value, scopeContext.value, now.value))
  const categories = computed(() => categorySummaries(data.value, scopeContext.value))
  const actions = computed(() => actionItems(data.value, scopeContext.value, now.value))
  const vehicleSummary = computed(() => vehicleHeadline(vehicle.value, scopeContext.value.label))
  const overall = computed(() => countReady(scopedAssets(data.value, scopeContext.value)))

  const freshness = computed(() => {
    const depots = data.value.depots.filter((depot) => scopeContext.value.depotIds.has(depot.id))
    const latestReportAt = depots.map((depot) => depot.lastReportAt).sort().at(-1) ?? now.value

    return { latestReportAt, staleDepots: depots.filter((depot) => isReportStale(depot, now.value)), depotCount: depots.length }
  })

  const findDepot = (depotId: string) => data.value.depots.find((depot) => depot.id === depotId)
  const findRegion = (regionId: string) => data.value.regions.find((region) => region.id === regionId)
  const findUnit = (unitId: string) => data.value.units.find((unit) => unit.id === unitId)
  const findAsset = (assetId: string) => data.value.assets.find((asset) => asset.id === assetId)

  return {
    isLoading,
    errorMessage,
    library,
    now,
    scope,
    selected,
    reminders,
    lastReport,
    fetchLibrary,
    submitReport,
    undoLastReport,
    toggleAccount,
    setScope,
    select,
    clearSelection,
    sendReminder,
    hasReminder,
    data,
    scopeContext,
    scopeOptions,
    vehicle,
    categories,
    actions,
    vehicleSummary,
    overall,
    freshness,
    findDepot,
    findRegion,
    findUnit,
    findAsset,
  }
})
