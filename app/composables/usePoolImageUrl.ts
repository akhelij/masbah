// Resolve a pool photo `storage_path` to a displayable URL, and format MAD
// prices. Auto-imported, used by the data composables and the pool UI.

/**
 * Returns a function that turns a `pool_photos.storage_path` into an image URL.
 *
 * Seed data stores full Unsplash URLs (returned untouched), while real uploads
 * store a bucket key (`<pool_id>/<file>`), resolved to the public URL of the
 * `pool-photos` bucket.
 *
 * Call it in setup, next to useSupabaseClient(), and use the returned function
 * inside data handlers. The Nuxt instance is gone on the server once a handler
 * has awaited, so the config can't be read there: doing so sent raw keys to the
 * page and broke every uploaded photo.
 */
export function usePoolImageUrl(): (storagePath: string | null | undefined) => string | null {
  const base = String(useRuntimeConfig().public.supabase.url).replace(/\/+$/, '')
  return (storagePath) => {
    if (!storagePath) return null
    if (/^https?:\/\//i.test(storagePath)) return storagePath
    return `${base}/storage/v1/object/public/pool-photos/${storagePath.replace(/^\/+/, '')}`
  }
}

/**
 * Group digits the same way in every language and on every device ("1 500").
 * `fr-MA` and `ar-MA` print "1.500", which reads as 1.5, and a bare
 * toLocaleString() follows the server's language ("1,500").
 */
export function formatNumber(n: number): string {
  return n.toLocaleString('fr-FR')
}

/**
 * Format a MAD amount like the `common.priceFmt` i18n key ("350 DH" /
 * "350 درهم"). `locale` is the active i18n
 * code; defaults to French.
 */
export function formatMad(n: number | null | undefined, locale: string = 'fr'): string {
  const value = typeof n === 'number' && Number.isFinite(n) ? n : 0
  const lang = locale.startsWith('ar') ? 'ar' : 'fr'
  const currency = lang === 'ar' ? 'درهم' : 'DH'
  return `${formatNumber(value)} ${currency}`
}
