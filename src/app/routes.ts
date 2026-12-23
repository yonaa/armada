import { defineAsyncComponent, type Component } from 'vue'

const FleetPage = defineAsyncComponent(() => import('@/pages/fleet').then((module) => module.FleetPage))
const PersonelPage = defineAsyncComponent(() => import('@/pages/personel').then((module) => module.PersonelPage))
const FacilitiesPage = defineAsyncComponent(() => import('@/pages/facilities').then((module) => module.FacilitiesPage))
const WorkPlanPage = defineAsyncComponent(() => import('@/pages/work-plan').then((module) => module.WorkPlanPage))
const SituationPage = defineAsyncComponent(() => import('@/pages/situation').then((module) => module.SituationPage))
const OperatorPage = defineAsyncComponent(() => import('@/pages/operator').then((module) => module.OperatorPage))
const AdminPage = defineAsyncComponent(() => import('@/pages/admin').then((module) => module.AdminPage))
const CategoryPage = defineAsyncComponent(() => import('@/pages/category').then((module) => module.CategoryPage))

/** Path (without "#/") → page. Unknown paths fall back to Armada. */
export const ROUTES: Record<string, { component: Component; props?: Record<string, unknown> }> = {
  '': { component: FleetPage },
  bus: { component: CategoryPage, props: { category: 'bus' } },
  truk: { component: CategoryPage, props: { category: 'truk' } },
  kapal: { component: CategoryPage, props: { category: 'kapal' } },
  pesawat: { component: CategoryPage, props: { category: 'pesawat' } },
  alat: { component: CategoryPage, props: { category: 'alat' } },
  personel: { component: PersonelPage },
  fasilitas: { component: FacilitiesPage },
  'rencana-kerja': { component: WorkPlanPage },
  situasi: { component: SituationPage },
  operator: { component: OperatorPage },
  admin: { component: AdminPage },
}
