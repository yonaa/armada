/**
 * Asserts that every total on the page adds up from the fictional data library, in every scope.
 * Run: bun run check
 */
import assert from 'node:assert/strict'
import { DEMO_NOW } from '../src/entities/readiness/model/library.data'
import { generateLibrary } from '../src/entities/readiness/model/library.generate'
import {
  actionItems,
  vehicleGroups,
  categorySummaries,
  resolveScope,
  scopedAssets,
} from '../src/entities/readiness/model/readiness.selectors'
import { cancelledTripRows, tripActivityRows, completedWeeks } from '../src/entities/readiness/model/trip.selectors'

const library = generateLibrary()

assert.deepEqual(generateLibrary(), library, 'library is deterministic for the same seed')

const depotIds = new Set(library.depots.map((depot) => depot.id))
const unitIds = new Set(library.units.map((unit) => unit.id))
const regionIds = new Set(library.regions.map((region) => region.id))

for (const depot of library.depots) {
  assert.ok(regionIds.has(depot.regionId), `${depot.name}: region exists`)
}

for (const asset of library.assets) {
  assert.ok(depotIds.has(asset.depotId) && depotIds.has(asset.positionDepotId), `${asset.id}: depots exist`)
  assert.ok(asset.unitId === null || unitIds.has(asset.unitId), `${asset.id}: unit exists`)
  assert.equal(asset.status === 'siap', asset.reason === null, `${asset.id}: reason only when not ready`)
}

const planById = new Map(library.tripPlans.map((plan) => [plan.id, plan]))

for (const plan of library.tripPlans) {
  assert.ok(unitIds.has(plan.unitId), `${plan.id}: unit exists`)
  assert.ok(plan.trips > 0 && plan.hours > 0, `${plan.id}: trips and hours`)
}

for (const trip of library.cancelledTrips) {
  const plan = planById.get(trip.planId)

  assert.ok(plan && plan.unitId === trip.unitId, `${trip.id}: plan of the same division`)
  assert.equal(library.assets.find((asset) => asset.id === trip.assetId)?.unitId, trip.unitId, `${trip.id}: vehicle of the same division`)
  assert.ok(Date.parse(trip.at) < Date.parse(DEMO_NOW), `${trip.id}: in the past`)
}

for (const plan of library.tripPlans) {
  assert.ok(library.cancelledTrips.filter((trip) => trip.planId === plan.id).length <= plan.trips, `${plan.id}: no more cancelled than planned`)
}

const scopes = ['all', ...library.regions.map((region) => region.id), ...library.depots.map((depot) => depot.id)]

for (const scope of scopes) {
  const context = resolveScope(library, scope)
  const assets = scopedAssets(library, context)
  const categories = categorySummaries(library, context)

  for (const category of categories) {
    const inCategory = assets.filter((asset) => asset.category === category.category)
    const rowTotal = category.rows.reduce((sum, row) => sum + row.count.total, 0)
    const rowReady = category.rows.reduce((sum, row) => sum + row.count.ready, 0)

    assert.equal(category.count.total, inCategory.length, `${scope} ${category.name}: KPI = assets`)
    assert.equal(rowTotal, category.count.total, `${scope} ${category.name}: strength rows add to KPI`)
    assert.equal(rowReady, category.count.ready, `${scope} ${category.name}: ready rows add to KPI`)
    assert.equal(category.count.ready + category.count.notReady, category.count.total, `${scope} ${category.name}: S + T/S = Kuat`)
  }

  const groups = vehicleGroups(library, context, DEMO_NOW)
  const vehicleTotal = groups.reduce((sum, group) => sum + group.count.total, 0)

  for (const group of groups) {
    assert.equal(group.count.total, group.rows.reduce((sum, row) => sum + row.count.total, 0), `${scope} ${group.region.name}: subtotal`)
    assert.equal(group.count.ready, group.rows.reduce((sum, row) => sum + row.count.ready, 0), `${scope} ${group.region.name}: ready subtotal`)

    for (const row of group.rows) {
      assert.equal(row.count.total, row.unit.strength, `${row.unit.name}: assets = strength`)
      assert.equal(row.positions.reduce((sum, position) => sum + position.count, 0), row.count.total, `${row.unit.name}: positions add up`)
    }
  }

  assert.equal(vehicleTotal, categories.filter((category) => category.category !== 'alat').reduce((sum, category) => sum + category.count.total, 0), `${scope}: division table = vehicle KPIs`)

  const completed = tripActivityRows(library, context, completedWeeks(DEMO_NOW))
  const missed = cancelledTripRows(library, context, completedWeeks(DEMO_NOW)).length

  assert.equal(completed.reduce((sum, row) => sum + row.plannedTrips - row.completedTrips, 0), missed, `${scope}: planned - completed = cancelled trips`)

  for (const item of actionItems(library, context, DEMO_NOW)) {
    assert.ok(item.target.id, `${scope}: action ${item.id} has a target`)
  }
}

const all = categorySummaries(library, resolveScope(library, 'all'))
const perRegion = library.regions.map((region) => categorySummaries(library, resolveScope(library, region.id)))

all.forEach((category, index) => {
  const regionSum = perRegion.reduce((sum, summaries) => sum + summaries[index].count.total, 0)

  assert.equal(regionSum, category.count.total, `${category.name}: regions add up to all`)
})

console.log(`ok: ${library.assets.length} assets, ${library.units.length} divisions, ${library.depots.length} depots; totals add up in ${scopes.length} scopes`)
