// GA4 page views on client-side navigation.
// The inline gtag('config') used to pin page_location to the first URL, so every
// SPA navigation was reported as the landing page (pool, city and blog pages were
// invisible in GA4). Now the config call sends the first page_view on its own
// and this plugin reports each later route change with its real URL.
// GA4 Admin → Data streams → Enhanced measurement → "Page changes based on browser
// history events" must be OFF, or route changes are counted twice.
export default defineNuxtPlugin(() => {
  const router = useRouter()
  router.afterEach((to, from) => {
    if (to.fullPath === from.fullPath || !from.matched.length) return // skip the first load
    const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag
    if (!gtag) return
    // wait a tick so useHead has applied the new <title>
    setTimeout(() => {
      gtag('event', 'page_view', {
        page_location: window.location.href,
        page_title: document.title,
      })
    }, 0)
  })
})
