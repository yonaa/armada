export type ReadinessStatus = 'siap' | 'terbatas' | 'tidak-siap' | 'tidak-ada-data'

export type AssetCategory = 'bus' | 'truk' | 'kapal' | 'pesawat' | 'alat'

export type NotReadyReason = 'perawatan' | 'suku-cadang' | 'kerusakan'

export type CrewRole = 'pengemudi' | 'pendamping' | 'juru-mesin' | 'layanan' | 'pengatur-muatan'

export type FacilityKind = 'bengkel' | 'bahan-bakar' | 'area-muat' | 'ruang-tunggu'

export type DepotClass = 'A' | 'B' | 'C'

export interface Region {
  id: string
  name: string
  shortName: string
}

export interface Depot {
  id: string
  code: string
  name: string
  regionId: string
  city: string
  depotClass: DepotClass
  latitude: number
  longitude: number
  lastReportAt: string
}

export interface VehicleType {
  id: string
  label: string
  category: Exclude<AssetCategory, 'alat'>
  designation: string
}

export interface Unit {
  id: string
  name: string
  depotId: string
  vehicleTypeId: string
  strength: number
  readinessRate: number
}

export interface Asset {
  id: string
  registration: string
  category: AssetCategory
  subCategory: string
  label: string
  unitId: string | null
  depotId: string
  positionDepotId: string
  status: 'siap' | 'tidak-siap'
  reason: NotReadyReason | null
  notReadySince: string | null
  lastMaintenanceAt: string
  nextMaintenanceAt: string
}

export interface CrewCount {
  unitId: string
  role: CrewRole
  ready: number | null
}

export interface Facility {
  id: string
  depotId: string
  kind: FacilityKind
  status: 'siap' | 'terbatas' | 'tidak-siap'
  note: string
}

export type AccountRole = 'operator' | 'pimpinan' | 'admin'

/** Role-based demo accounts (no personal names). scopeId = depot id, region id or 'all'. */
export interface Account {
  id: string
  username: string
  role: AccountRole
  scopeId: string
  lastLoginAt: string
  isActive: boolean
}

export type ServiceType = 'penumpang' | 'kargo' | 'carter' | 'uji-coba'

export type CancelReason = 'cuaca' | 'kerusakan' | 'izin' | 'awak'

/** Plan line: trips and hours one division plans for one service in the week starting weekStart (Monday). */
export interface TripPlan {
  id: string
  unitId: string
  weekStart: string
  service: ServiceType
  trips: number
  hours: number
}

/** A planned trip that did not happen (cancelled before departure) or was aborted after departure. */
export interface CancelledTrip {
  id: string
  planId: string
  unitId: string
  assetId: string
  at: string
  reason: CancelReason
  isAborted: boolean
}

export interface ReadinessLibrary {
  generatedAt: string
  regions: Region[]
  depots: Depot[]
  vehicleTypes: VehicleType[]
  units: Unit[]
  assets: Asset[]
  crew: CrewCount[]
  facilities: Facility[]
  accounts: Account[]
  tripPlans: TripPlan[]
  cancelledTrips: CancelledTrip[]
}

export type EntityKind = 'region' | 'depot' | 'unit' | 'asset'

export interface EntityReference {
  kind: EntityKind
  id: string
}

export interface ActionItem {
  id: string
  status: ReadinessStatus
  title: string
  detail: string
  target: EntityReference
  depotId: string | null
  regionId: string
  rank: number
}

export interface ReportReminder {
  id: string
  depotId: string
  sentAt: string
}

/** Scope = 'all', a region id or a depot id. */
export type Scope = string
