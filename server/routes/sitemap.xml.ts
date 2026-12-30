// Dynamic sitemap (Nitro route) — emits both locale prefixes (/fr, /ar) for
// every URL, each with xhtml:link rel="alternate" hreflang alternates. Pool
// ids and city slugs are fetched from Supabase via PostgREST using the public
// (anon) key exposed by @nuxtjs/supabase at config.public.supabase.{url,key}.
// The site base URL is config.public.siteUrl (NUXT_PUBLIC_SITE_URL).

interface PoolRow {
  id: string
  city_id: string | null
  updated_at: string
}
interface CityRow {
  id: string
  slug: string
}
interface SitemapPath {
  path: string
  lastmod?: string
}

const LOCALES = ['fr', 'ar'] as const
type Locale = (typeof LOCALES)[number]

function xmlEscape(s: string): string {
  return s.replace(/[&<>"']/g, (c) => {
    switch (c) {
      case '&':
        return '&amp;'
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '"':
        return '&quot;'
      default:
        return '&apos;'
    }
  })
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const base = String(config.public.siteUrl || '').replace(/\/+$/, '')
  const supaUrl = String(config.public.supabase?.url || '').replace(/\/+$/, '')
  const supaKey = String(config.public.supabase?.key || '')

  // Fetch published pool ids + active city slugs in parallel. PostgREST errors
  // shouldn't 500 the sitemap — fall back to the static URLs instead.
  const dynamicPaths: SitemapPath[] = []
  let complete = false
  if (supaUrl && supaKey) {
    const headers = { apikey: supaKey, Authorization: `Bearer ${supaKey}` }
    const [pools, cities] = await Promise.allSettled([
      $fetch<PoolRow[]>(`${supaUrl}/rest/v1/pools_public`, {
        params: { select: 'id,city_id,updated_at' },
        headers,
      }),
      $fetch<CityRow[]>(`${supaUrl}/rest/v1/cities`, {
        params: { select: 'id,slug', is_active: 'eq.true' },
        headers,
      }),
    ])
    complete = pools.status === 'fulfilled' && cities.status === 'fulfilled'
    const poolRows = (pools.status === 'fulfilled' ? pools.value : []).filter(
      (p) => !isDemoPool(p.id)
    )
    const cityRows = cities.status === 'fulfilled' ? cities.value : []

    // Latest pool update per city. Cities without a pool are noindex → left out.
    const cityLastmod = new Map<string, string>()
    for (const p of poolRows) {
      if (!p.city_id) continue
      const prev = cityLastmod.get(p.city_id)
      if (!prev || Date.parse(p.updated_at) > Date.parse(prev)) {
        cityLastmod.set(p.city_id, p.updated_at)
      }
    }
    for (const c of cityRows) {
      const lastmod = cityLastmod.get(c.id)
      if (lastmod) dynamicPaths.push({ path: `/piscines/${c.slug}`, lastmod })
    }
    for (const p of poolRows) dynamicPaths.push({ path: `/pools/${p.id}`, lastmod: p.updated_at })
  }

  // Build the list of path *suffixes* (locale prefix is added per-locale).
  const staticPaths: string[] = [
    '',
    '/search',
    '/comment-ca-marche',
    '/devenir-hote',
    '/conditions',
    '/confidentialite',
    '/blog',
    '/blog/louer-piscine-privee-maroc',
    '/blog/prix-location-piscine-privee-maroc',
    '/blog/location-piscine-marrakech-agadir-rabat',
    '/blog/devenir-hote-piscine-maroc',
    '/blog/meilleures-piscines-casablanca',
  ]
  const paths: SitemapPath[] = [...staticPaths.map((path) => ({ path })), ...dynamicPaths]

  function loc(locale: Locale, path: string): string {
    return `${base}/${locale}${path}`
  }

  const urls: string[] = []
  for (const { path, lastmod } of paths) {
    for (const locale of LOCALES) {
      const alternates = LOCALES.map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${alt}" href="${xmlEscape(loc(alt, path))}"/>`
      )
      // x-default points at the default locale (fr).
      alternates.push(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${xmlEscape(loc('fr', path))}"/>`
      )
      urls.push(
        `  <url>\n` +
          `    <loc>${xmlEscape(loc(locale, path))}</loc>\n` +
          (lastmod ? `    <lastmod>${xmlEscape(lastmod)}</lastmod>\n` : '') +
          `${alternates.join('\n')}\n` +
          `  </url>`
      )
    }
  }

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${urls.join('\n')}\n` +
    `</urlset>\n`

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  // Don't let the CDN keep a partial sitemap after a failed fetch.
  setHeader(
    event,
    'Cache-Control',
    complete ? 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400' : 'no-store'
  )
  return body
})
