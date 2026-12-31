/** Adds "https://" when it is missing. Returns null for anything but a web or mail address. */
export function toLinkAddress(text: string): string | null {
  const address = text.trim()
  if (address === '' || /\s/.test(address)) return null
  const withProtocol = /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(address) ? address : `https://${address}`
  try {
    const { protocol } = new URL(withProtocol)
    return ['http:', 'https:', 'mailto:'].includes(protocol) ? withProtocol : null
  } catch {
    return null
  }
}
