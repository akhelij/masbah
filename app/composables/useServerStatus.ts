/**
 * Set the HTTP status of a server-rendered page once its data has loaded, so
 * the page's own "not found" block isn't served with a 200 (soft 404).
 * A failed fetch answers 503: search engines retry later instead of dropping
 * the page. No-op in the browser.
 */
export function useServerStatus(
  ready: PromiseLike<unknown>,
  state: { missing: () => boolean; failed: () => boolean }
): void {
  if (!import.meta.server) return
  const event = useRequestEvent()
  onServerPrefetch(async () => {
    await ready
    if (!event) return
    if (state.failed()) setResponseStatus(event, 503)
    else if (state.missing()) setResponseStatus(event, 404)
  })
}
