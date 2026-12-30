const QUALITY = 0.82

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY))
}

/**
 * Encode a canvas as WebP, or JPEG where the browser can't write WebP.
 * canvas.toBlob() doesn't fail on an unsupported type (WebP on Safari): it
 * silently returns a PNG, which is how 3.7 MB files reached the bucket.
 */
export async function encodePhoto(
  canvas: HTMLCanvasElement
): Promise<{ blob: Blob; ext: 'webp' | 'jpg' } | null> {
  const webp = await toBlob(canvas, 'image/webp')
  if (webp?.type === 'image/webp') return { blob: webp, ext: 'webp' }

  // JPEG has no transparency: put white behind the picture, not black.
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  const jpeg = await toBlob(canvas, 'image/jpeg')
  return jpeg?.type === 'image/jpeg' ? { blob: jpeg, ext: 'jpg' } : null
}
