import { afterEach, describe, expect, it, vi } from 'vitest'
import { usePoolImageUrl } from '~/composables/usePoolImageUrl'
import { encodePhoto } from '~/utils/encodePhoto'

const BASE = 'https://project.supabase.co'
const KEY = '9208fcad-ffcf-40c4-8ce6-7a96009ed971/e789187f-365f-46c9-a42a-b83580d637c5.webp'

function stubConfig(url: string): void {
  vi.stubGlobal('useRuntimeConfig', () => ({ public: { supabase: { url } } }))
}

afterEach(() => vi.unstubAllGlobals())

describe('usePoolImageUrl', () => {
  it('turns an uploaded photo key into its public bucket URL', () => {
    stubConfig(`${BASE}/`)
    expect(usePoolImageUrl()(`/${KEY}`)).toBe(`${BASE}/storage/v1/object/public/pool-photos/${KEY}`)
  })

  // The live bug: on the server the Nuxt instance is gone once a data handler
  // has awaited, so the page printed the raw key as the image address.
  it('still resolves after an await, when the Nuxt instance is gone', async () => {
    stubConfig(BASE)
    const imageUrl = usePoolImageUrl()
    vi.stubGlobal('useRuntimeConfig', () => {
      throw new Error('[nuxt] composable called outside setup')
    })
    await Promise.resolve()
    expect(imageUrl(KEY)).toBe(`${BASE}/storage/v1/object/public/pool-photos/${KEY}`)
  })

  it('keeps full URLs and answers null without a photo', () => {
    stubConfig(BASE)
    const imageUrl = usePoolImageUrl()
    expect(imageUrl('https://images.unsplash.com/a.jpg')).toBe('https://images.unsplash.com/a.jpg')
    expect(imageUrl(null)).toBeNull()
    expect(imageUrl('')).toBeNull()
  })
})

describe('encodePhoto', () => {
  /** A canvas whose browser can only encode the given types (others → PNG, per spec). */
  function fakeCanvas(supported: string[]) {
    const ctx = { globalCompositeOperation: '', fillStyle: '', fillRect: vi.fn() }
    return {
      width: 10,
      height: 10,
      getContext: () => ctx,
      toBlob: (cb: (b: Blob) => void, type: string) =>
        cb(new Blob(['x'], { type: supported.includes(type) ? type : 'image/png' })),
    } as unknown as HTMLCanvasElement
  }

  it('uses WebP when the browser can encode it', async () => {
    const out = await encodePhoto(fakeCanvas(['image/webp', 'image/jpeg']))
    expect(out).toMatchObject({ ext: 'webp', blob: { type: 'image/webp' } })
  })

  it('falls back to JPEG instead of a multi-megabyte PNG', async () => {
    const out = await encodePhoto(fakeCanvas(['image/jpeg']))
    expect(out).toMatchObject({ ext: 'jpg', blob: { type: 'image/jpeg' } })
  })
})
