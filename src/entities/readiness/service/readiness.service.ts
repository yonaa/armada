import { generateLibrary } from '../model/library.generate'
import type { ReadinessLibrary } from '../model/readiness.model'

/**
 * Demo data source. There is no backend yet: the library is generated locally from a fixed seed.
 * When an API exists, replace this with httpClient calls and keep the same return type.
 */
export const ReadinessService = {
  async getLibrary(): Promise<ReadinessLibrary> {
    return generateLibrary()
  },
}
