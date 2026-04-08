import { computed, ref, shallowRef } from 'vue'
import type { H2HMap, PlayerProfile, PlayerRow, TeamSplit } from '../types/player'
import { buildProfiles, buildTeams } from '../lib/analytics'

export function useAnalyticsData() {
  const loading = ref(true)
  const error = ref<string | null>(null)
  const players = shallowRef<PlayerRow[]>([])
  const h2h = shallowRef<H2HMap>({})

  const base = import.meta.env.BASE_URL

  async function load() {
    loading.value = true
    error.value = null
    try {
      const [p, h] = await Promise.all([
        fetch(`${base}data/players.json`).then((r) => {
          if (!r.ok) throw new Error(`players.json ${r.status}`)
          return r.json() as Promise<PlayerRow[]>
        }),
        fetch(`${base}data/h2h.json`).then((r) => {
          if (!r.ok) throw new Error(`h2h.json ${r.status}`)
          return r.json() as Promise<H2HMap>
        }),
      ])
      players.value = p
      h2h.value = h
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e)
    } finally {
      loading.value = false
    }
  }

  const profiles = computed<PlayerProfile[]>(() => buildProfiles(players.value, h2h.value))

  const teamSplit = computed<TeamSplit | null>(() => buildTeams(players.value))

  return { loading, error, players, h2h, profiles, teamSplit, load, base }
}
