/**
 * Admin: role-based demo accounts and report compliance per depot.
 */
import { hoursBetween } from '@/shared/lib/date'
import type { Account, AccountRole, Depot, EntityKind, ReadinessLibrary } from './readiness.model'
import { ALL_SCOPE, isReportStale, type ScopeContext } from './readiness.selectors'

export const ACCOUNT_ROLE_LABELS: Record<AccountRole, string> = { operator: 'Operator Depo', pimpinan: 'Pimpinan', admin: 'Admin' }

export interface AccountRow {
  account: Account
  roleLabel: string
  scope: { kind: EntityKind | null; id: string; label: string }
  loginHoursAgo: number
}

/** Accounts whose scope falls inside the chosen scope; all-region accounts only show for "semua wilayah". */
export function accountRows(library: ReadinessLibrary, context: ScopeContext, now: string): AccountRow[] {
  const roleOrder: AccountRole[] = ['admin', 'pimpinan', 'operator']

  return library.accounts
    .filter((account) =>
      account.scopeId === ALL_SCOPE ? context.scope === ALL_SCOPE : context.depotIds.has(account.scopeId) || (context.regionIds.has(account.scopeId) && context.depotIds.size > 1),
    )
    .map((account) => {
      const depot = library.depots.find((candidate) => candidate.id === account.scopeId)
      const region = library.regions.find((candidate) => candidate.id === account.scopeId)

      return {
        account,
        roleLabel: ACCOUNT_ROLE_LABELS[account.role],
        scope: depot
          ? { kind: 'depot' as const, id: depot.id, label: depot.name }
          : region
            ? { kind: 'region' as const, id: region.id, label: region.name }
            : { kind: null, id: ALL_SCOPE, label: 'Semua wilayah' },
        loginHoursAgo: hoursBetween(account.lastLoginAt, now),
      }
    })
    .sort((first, second) => roleOrder.indexOf(first.account.role) - roleOrder.indexOf(second.account.role) || first.account.username.localeCompare(second.account.username))
}

export interface ReportCompliance {
  depot: Depot
  hoursAgo: number
  isStale: boolean
  operator: Account | undefined
}

/** Oldest report first, with the depot's operator account so the admin sees why a report is missing. */
export function reportCompliance(library: ReadinessLibrary, context: ScopeContext, now: string): ReportCompliance[] {
  return library.depots
    .filter((depot) => context.depotIds.has(depot.id))
    .map((depot) => ({
      depot,
      hoursAgo: hoursBetween(depot.lastReportAt, now),
      isStale: isReportStale(depot, now),
      operator: library.accounts.find((account) => account.role === 'operator' && account.scopeId === depot.id),
    }))
    .sort((first, second) => second.hoursAgo - first.hoursAgo || first.depot.name.localeCompare(second.depot.name, 'id'))
}
