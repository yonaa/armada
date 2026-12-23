export type RoleId = 'pimpinan' | 'operator'

export interface RoleOption {
  id: RoleId
  label: string
  description: string
}

export const ROLE_OPTIONS: RoleOption[] = [
  { id: 'pimpinan', label: 'Pimpinan', description: 'Ringkasan semua wilayah, tabel lengkap tersedia' },
  { id: 'operator', label: 'Operator Depo', description: 'Fokus ke depo sendiri dan hal yang perlu ditindaklanjuti' },
]

/** Demo account: fictional user, home depot from the fictional library. */
export const DEMO_USER = { name: 'Pengguna Demo', homeDepotId: 'depot-smg' }
