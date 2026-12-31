export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
}

/** Groups digits for an input: "150000" becomes "150.000". */
export function groupDigits(digits: string): string {
  return digits === '' ? '' : new Intl.NumberFormat('vi-VN').format(Number(digits))
}

export function formatDateTime(iso: string, language: string): string {
  return new Intl.DateTimeFormat(language, { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
}
