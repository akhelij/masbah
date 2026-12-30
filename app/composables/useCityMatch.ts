import type { City } from '~/types/db'

/**
 * Match free text typed by a visitor to a known city: accents, case and
 * hyphens are ignored, and the French name, Arabic name or slug all work.
 */
export function useCityMatch() {
  const { cities } = useCities()
  const norm = (s: string): string =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[\s'-]+/g, ' ')
      .trim()

  function matchCity(text: string): City | null {
    const n = norm(text)
    if (!n) return null
    return (
      cities.value.find(
        (c) => norm(c.name_fr) === n || norm(c.name_ar) === n || norm(c.slug) === n
      ) ?? null
    )
  }
  return { matchCity }
}
