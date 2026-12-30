/**
 * Absolute URL of a reduced copy of a photo, for link previews (og:image).
 * WhatsApp and others skip or time out on multi-megabyte originals.
 */
export function useShareImage(): (url: string) => string {
  const img = useImage()
  const { siteUrl } = useRuntimeConfig().public
  return (url) => new URL(img(url, { width: 1024, quality: 75 }), siteUrl).href
}
