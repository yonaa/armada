/**
 * Fictional data library for a made-up public transport company: every region, depot, division, vehicle and number is invented.
 * Map positions are city centres moved by a seeded offset, never real sites.
 */
import type { VehicleType, AssetCategory, DepotClass, Region, CrewRole, CancelReason, FacilityKind, ServiceType } from './readiness.model'

/** Demo clock: the app always shows the data as of this moment. */
export const DEMO_NOW = '2026-12-17T09:00:00+07:00'

export const LIBRARY_SEED = 20261217

export const STALE_AFTER_HOURS = 24

export const READY_TARGET_PERCENT = 75

export const READY_FLOOR_PERCENT = 50

export const REGIONS: Region[] = [
  { id: 'wilayah-barat', name: 'Wilayah Barat', shortName: 'Barat' },
  { id: 'wilayah-tengah', name: 'Wilayah Tengah', shortName: 'Tengah' },
  { id: 'wilayah-timur', name: 'Wilayah Timur', shortName: 'Timur' },
]

interface DepotDefinition {
  code: string
  name: string
  regionId: string
  city: string
  depotClass: DepotClass
  cityLatitude: number
  cityLongitude: number
  reportHoursAgo: number
}

export const DEPOT_DEFINITIONS: DepotDefinition[] = [
  { code: 'BDG', name: 'Depo Bandung', regionId: 'wilayah-barat', city: 'Bandung', depotClass: 'A', cityLatitude: -6.91, cityLongitude: 107.61, reportHoursAgo: 2 },
  { code: 'LPG', name: 'Depo Bandar Lampung', regionId: 'wilayah-barat', city: 'Bandar Lampung', depotClass: 'B', cityLatitude: -5.4, cityLongitude: 105.27, reportHoursAgo: 2 },
  { code: 'PLB', name: 'Depo Palembang', regionId: 'wilayah-barat', city: 'Palembang', depotClass: 'B', cityLatitude: -2.98, cityLongitude: 104.76, reportHoursAgo: 3 },
  { code: 'PDG', name: 'Depo Padang', regionId: 'wilayah-barat', city: 'Padang', depotClass: 'C', cityLatitude: -0.95, cityLongitude: 100.37, reportHoursAgo: 74 },
  { code: 'SBY', name: 'Depo Surabaya', regionId: 'wilayah-tengah', city: 'Surabaya', depotClass: 'A', cityLatitude: -7.29, cityLongitude: 112.7, reportHoursAgo: 2 },
  { code: 'SMG', name: 'Depo Semarang', regionId: 'wilayah-tengah', city: 'Semarang', depotClass: 'B', cityLatitude: -7.02, cityLongitude: 110.42, reportHoursAgo: 2 },
  { code: 'BPN', name: 'Depo Balikpapan', regionId: 'wilayah-tengah', city: 'Balikpapan', depotClass: 'B', cityLatitude: -1.22, cityLongitude: 116.86, reportHoursAgo: 16 },
  { code: 'MKS', name: 'Depo Makassar', regionId: 'wilayah-tengah', city: 'Makassar', depotClass: 'C', cityLatitude: -5.14, cityLongitude: 119.45, reportHoursAgo: 2 },
  { code: 'KPG', name: 'Depo Kupang', regionId: 'wilayah-timur', city: 'Kupang', depotClass: 'A', cityLatitude: -10.17, cityLongitude: 123.62, reportHoursAgo: 3 },
  { code: 'AMB', name: 'Depo Ambon', regionId: 'wilayah-timur', city: 'Ambon', depotClass: 'B', cityLatitude: -3.68, cityLongitude: 128.2, reportHoursAgo: 2 },
  { code: 'SRG', name: 'Depo Sorong', regionId: 'wilayah-timur', city: 'Sorong', depotClass: 'B', cityLatitude: -0.88, cityLongitude: 131.3, reportHoursAgo: 50 },
  { code: 'JYP', name: 'Depo Jayapura', regionId: 'wilayah-timur', city: 'Jayapura', depotClass: 'C', cityLatitude: -2.6, cityLongitude: 140.67, reportHoursAgo: 2 },
]

export const VEHICLE_TYPES: VehicleType[] = [
  { id: 'bus-besar', label: 'Bus besar', category: 'bus', designation: 'BB' },
  { id: 'bus-sedang', label: 'Bus sedang', category: 'bus', designation: 'BS' },
  { id: 'truk-boks', label: 'Truk boks', category: 'truk', designation: 'TB' },
  { id: 'truk-tronton', label: 'Truk tronton', category: 'truk', designation: 'TT' },
  { id: 'kapal-feri', label: 'Kapal feri', category: 'kapal', designation: 'KF' },
  { id: 'kapal-kargo', label: 'Kapal kargo', category: 'kapal', designation: 'KK' },
  { id: 'pesawat-perintis', label: 'Pesawat perintis', category: 'pesawat', designation: 'PP' },
  { id: 'pesawat-kargo', label: 'Pesawat kargo', category: 'pesawat', designation: 'PK' },
]

interface UnitDefinition {
  number: number
  depotCode: string
  vehicleTypeId: string
  strength: number
  readinessRate: number
}

export const UNIT_DEFINITIONS: UnitDefinition[] = [
  { number: 101, depotCode: 'BDG', vehicleTypeId: 'bus-besar', strength: 16, readinessRate: 0.62 },
  { number: 102, depotCode: 'BDG', vehicleTypeId: 'truk-boks', strength: 9, readinessRate: 0.55 },
  { number: 103, depotCode: 'LPG', vehicleTypeId: 'kapal-feri', strength: 7, readinessRate: 0.6 },
  { number: 104, depotCode: 'PLB', vehicleTypeId: 'truk-tronton', strength: 14, readinessRate: 0.7 },
  { number: 105, depotCode: 'PDG', vehicleTypeId: 'bus-sedang', strength: 8, readinessRate: 0.45 },
  { number: 106, depotCode: 'SBY', vehicleTypeId: 'bus-besar', strength: 12, readinessRate: 0.7 },
  { number: 107, depotCode: 'SMG', vehicleTypeId: 'truk-boks', strength: 10, readinessRate: 0.5 },
  { number: 108, depotCode: 'SMG', vehicleTypeId: 'bus-sedang', strength: 6, readinessRate: 0.35 },
  { number: 109, depotCode: 'BPN', vehicleTypeId: 'truk-tronton', strength: 12, readinessRate: 0.75 },
  { number: 110, depotCode: 'MKS', vehicleTypeId: 'kapal-kargo', strength: 6, readinessRate: 0.55 },
  { number: 111, depotCode: 'KPG', vehicleTypeId: 'kapal-feri', strength: 10, readinessRate: 0.15 },
  { number: 112, depotCode: 'KPG', vehicleTypeId: 'pesawat-perintis', strength: 5, readinessRate: 0.6 },
  { number: 113, depotCode: 'AMB', vehicleTypeId: 'kapal-kargo', strength: 5, readinessRate: 0.55 },
  { number: 114, depotCode: 'SRG', vehicleTypeId: 'pesawat-kargo', strength: 4, readinessRate: 0 },
]

/** Crew roles that apply per category; a role not listed shows as "tidak berlaku". */
export const CREW_ROLES_BY_CATEGORY: Record<VehicleType['category'], CrewRole[]> = {
  bus: ['pengemudi', 'pendamping', 'layanan'],
  truk: ['pengemudi', 'pendamping'],
  kapal: ['pengemudi', 'pendamping', 'juru-mesin', 'layanan', 'pengatur-muatan'],
  pesawat: ['pengemudi', 'pendamping', 'juru-mesin', 'pengatur-muatan'],
}

export const CREW_ROLES: { role: CrewRole; label: string; glossaryCode: string }[] = [
  { role: 'pengemudi', label: 'Pengemudi utama', glossaryCode: 'PU' },
  { role: 'pendamping', label: 'Pengemudi kedua', glossaryCode: 'PK' },
  { role: 'juru-mesin', label: 'Juru mesin', glossaryCode: 'JM' },
  { role: 'layanan', label: 'Awak layanan', glossaryCode: 'AL' },
  { role: 'pengatur-muatan', label: 'Pengatur muatan', glossaryCode: 'PM' },
]

interface GroundAssetDefinition {
  category: 'alat'
  subCategory: string
  prefix: string
  depotCode: string
  count: number
  readinessRate: number
}

export const GROUND_ASSET_DEFINITIONS: GroundAssetDefinition[] = [
  { category: 'alat', subCategory: 'Forklift', prefix: 'FL', depotCode: 'BDG', count: 12, readinessRate: 0.9 },
  { category: 'alat', subCategory: 'Forklift', prefix: 'FL', depotCode: 'SBY', count: 10, readinessRate: 0.85 },
  { category: 'alat', subCategory: 'Forklift', prefix: 'FL', depotCode: 'KPG', count: 8, readinessRate: 0.8 },
  { category: 'alat', subCategory: 'Forklift', prefix: 'FL', depotCode: 'BPN', count: 6, readinessRate: 0.8 },
  { category: 'alat', subCategory: 'Derek', prefix: 'DR', depotCode: 'BDG', count: 4, readinessRate: 0.75 },
  { category: 'alat', subCategory: 'Derek', prefix: 'DR', depotCode: 'SMG', count: 4, readinessRate: 0.7 },
  { category: 'alat', subCategory: 'Derek', prefix: 'DR', depotCode: 'SBY', count: 4, readinessRate: 0.7 },
  { category: 'alat', subCategory: 'Derek', prefix: 'DR', depotCode: 'PLB', count: 3, readinessRate: 0.6 },
  { category: 'alat', subCategory: 'Genset', prefix: 'GS', depotCode: 'BDG', count: 5, readinessRate: 0.85 },
  { category: 'alat', subCategory: 'Genset', prefix: 'GS', depotCode: 'MKS', count: 4, readinessRate: 0.7 },
  { category: 'alat', subCategory: 'Genset', prefix: 'GS', depotCode: 'JYP', count: 3, readinessRate: 0.65 },
  { category: 'alat', subCategory: 'Genset', prefix: 'GS', depotCode: 'AMB', count: 4, readinessRate: 0.75 },
  { category: 'alat', subCategory: 'Mobil servis', prefix: 'MS', depotCode: 'BDG', count: 4, readinessRate: 0.75 },
  { category: 'alat', subCategory: 'Mobil servis', prefix: 'MS', depotCode: 'LPG', count: 3, readinessRate: 0.7 },
  { category: 'alat', subCategory: 'Mobil servis', prefix: 'MS', depotCode: 'SBY', count: 4, readinessRate: 0.8 },
  { category: 'alat', subCategory: 'Mobil servis', prefix: 'MS', depotCode: 'KPG', count: 3, readinessRate: 0.6 },
  { category: 'alat', subCategory: 'Alat angkat peti kemas', prefix: 'AP', depotCode: 'SBY', count: 4, readinessRate: 0.8 },
  { category: 'alat', subCategory: 'Alat angkat peti kemas', prefix: 'AP', depotCode: 'MKS', count: 3, readinessRate: 0.7 },
  { category: 'alat', subCategory: 'Alat angkat peti kemas', prefix: 'AP', depotCode: 'KPG', count: 3, readinessRate: 0.6 },
]

export const CATEGORIES: { category: AssetCategory; number: string; name: string; icon: string; noun: string; readyVerb: string }[] = [
  { category: 'bus', number: 'I', name: 'Bus', icon: 'bus', noun: 'bus', readyVerb: 'siap berangkat' },
  { category: 'truk', number: 'II', name: 'Truk', icon: 'truck', noun: 'truk', readyVerb: 'siap berangkat' },
  { category: 'kapal', number: 'III', name: 'Kapal', icon: 'ship', noun: 'kapal', readyVerb: 'siap berlayar' },
  { category: 'pesawat', number: 'IV', name: 'Pesawat', icon: 'plane', noun: 'pesawat', readyVerb: 'siap terbang' },
  { category: 'alat', number: 'V', name: 'Alat pendukung', icon: 'wrench', noun: 'alat pendukung', readyVerb: 'siap dipakai' },
]

export const FACILITY_KINDS: { kind: FacilityKind; label: string }[] = [
  { kind: 'bengkel', label: 'Bengkel' },
  { kind: 'bahan-bakar', label: 'Bahan bakar' },
  { kind: 'area-muat', label: 'Area muat' },
  { kind: 'ruang-tunggu', label: 'Ruang tunggu' },
]

export const REASON_LABELS: Record<string, string> = {
  perawatan: 'dalam perawatan',
  'suku-cadang': 'menunggu suku cadang',
  kerusakan: 'rusak',
}

export const SERVICE_TYPES: { service: ServiceType; label: string }[] = [
  { service: 'penumpang', label: 'Penumpang' },
  { service: 'kargo', label: 'Kargo' },
  { service: 'carter', label: 'Carter' },
  { service: 'uji-coba', label: 'Uji coba' },
]

/** Main services per vehicle type, largest share first. Every division also makes the odd test trip after maintenance. */
export const SERVICES_BY_VEHICLE_TYPE: Record<string, ServiceType[]> = {
  'bus-besar': ['penumpang', 'carter'],
  'bus-sedang': ['penumpang', 'carter'],
  'truk-boks': ['kargo'],
  'truk-tronton': ['kargo', 'carter'],
  'kapal-feri': ['penumpang', 'kargo'],
  'kapal-kargo': ['kargo'],
  'pesawat-perintis': ['penumpang', 'kargo'],
  'pesawat-kargo': ['kargo'],
}

export const HOURS_PER_TRIP: Record<VehicleType['category'], number> = { bus: 8, truk: 10, kapal: 14, pesawat: 1.5 }

/** Demo rule: one vehicle makes at most this many trips a week (the rest of the week is standing time). */
export const TRIPS_PER_VEHICLE_PER_WEEK = 4

/** Demo rule: one complete crew makes at most this many trips a week. */
export const TRIPS_PER_CREW_PER_WEEK = 5

export const CANCEL_REASONS: { reason: CancelReason; label: string }[] = [
  { reason: 'cuaca', label: 'Cuaca' },
  { reason: 'kerusakan', label: 'Kerusakan kendaraan' },
  { reason: 'izin', label: 'Izin berangkat' },
  { reason: 'awak', label: 'Awak tidak tersedia' },
]
