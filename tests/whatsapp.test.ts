import { describe, expect, it } from 'vitest'
import ar from '../i18n/locales/ar.json'
import fr from '../i18n/locales/fr.json'
import { whatsappLink } from '~/utils/whatsappLink'

const textOf = (link: string | null) => new URL(link ?? '').searchParams.get('text')

describe('whatsappLink', () => {
  it('opens the number with the French text', () => {
    const link = whatsappLink('+212644464140', fr.hostLanding.whatsappMessage)
    expect(link).toMatch(/^https:\/\/wa\.me\/212644464140\?text=/)
    expect(textOf(link)).toBe(
      'Bonjour, je voudrais proposer ma piscine sur masbah.ma.\n' +
        'Ville et quartier :\n' +
        'Prix souhaité par demi-journée :\n' +
        'Je vous envoie 3 photos juste après ce message.'
    )
  })

  it('opens the number with the Arabic text', () => {
    expect(textOf(whatsappLink(212644464140, ar.hostLanding.whatsappMessage))).toBe(
      'السلام عليكم، أريد عرض مسبحي على masbah.ma.\n' +
        'المدينة والحي:\n' +
        'الثمن المقترح لنصف يوم:\n' +
        'سأرسل لكم 3 صور بعد هذه الرسالة.'
    )
  })

  it('gives no link when the number is empty', () => {
    expect(whatsappLink('', 'x')).toBeNull()
    expect(whatsappLink(undefined, 'x')).toBeNull()
  })
})
