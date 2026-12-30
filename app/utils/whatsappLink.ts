/**
 * wa.me link that opens a chat with `text` already written, or null when no
 * number is configured. Env overrides may reach us as a number, hence String().
 */
export function whatsappLink(phone: string | number | undefined, text: string): string | null {
  const digits = String(phone ?? '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null
}
