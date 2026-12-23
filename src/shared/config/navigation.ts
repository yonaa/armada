import {
  Activity, Building2, Bus, ClipboardList, LayoutGrid, Plane, Settings, Ship, Truck, UserCog, Users, Wrench,
} from 'lucide-vue-next'

export interface NavigationItem {
  icon: unknown
  label: string
  path: string
}

export const NAVIGATION: NavigationItem[][] = [
  [
    { icon: LayoutGrid, label: 'Semua armada', path: '' },
    { icon: Bus, label: 'Bus', path: 'bus' },
    { icon: Truck, label: 'Truk', path: 'truk' },
    { icon: Ship, label: 'Kapal', path: 'kapal' },
    { icon: Plane, label: 'Pesawat', path: 'pesawat' },
    { icon: Wrench, label: 'Alat pendukung', path: 'alat' },
    { icon: Users, label: 'Awak', path: 'personel' },
    { icon: Building2, label: 'Fasilitas operasi', path: 'fasilitas' },
  ],
  [
    { icon: ClipboardList, label: 'Rencana kerja', path: 'rencana-kerja' },
    { icon: Activity, label: 'Situasi', path: 'situasi' },
  ],
  [
    { icon: UserCog, label: 'Operator', path: 'operator' },
    { icon: Settings, label: 'Admin', path: 'admin' },
  ],
]

export function navigationLabel(path: string) {
  return NAVIGATION.flat().find((item) => item.path === path)?.label ?? 'Semua armada'
}
