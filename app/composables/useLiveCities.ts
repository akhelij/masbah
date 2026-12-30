import type { City } from '~/types/db'

/**
 * Active cities that have at least one published pool, most pools first.
 * Empty when nothing is published or the count query fails.
 */
export function useLiveCities() {
  const supabase = useSupabaseClient()
  const { cities } = useCities()

  const { data } = useAsyncData<Record<string, number>>('live-city-counts', async () => {
    const { data, error } = await supabase.from('pools_public').select('city_id')
    if (error) throw error
    const counts: Record<string, number> = {}
    for (const { city_id } of (data ?? []) as unknown as { city_id: string | null }[]) {
      if (city_id) counts[city_id] = (counts[city_id] ?? 0) + 1
    }
    return counts
  })

  const liveCities = computed<City[]>(() => {
    const counts = data.value ?? {}
    return cities.value
      .filter((c) => counts[c.id])
      .sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0))
  })
  return { liveCities }
}
