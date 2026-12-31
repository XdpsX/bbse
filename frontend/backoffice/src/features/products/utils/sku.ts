import { slugify } from '@/lib/slugify'

const MAX_LENGTH = 100

/** "ao-thun" with "Đỏ" and "S" becomes "AO-THUN-DO-S". */
export function suggestSku(slug: string, optionNames: string[]): string {
  return normalizeSku([slug, ...optionNames.map(slugify)].filter(Boolean).join('-')).slice(0, MAX_LENGTH)
}

/** The API stores SKUs like this. */
export function normalizeSku(sku: string): string {
  return sku.trim().toUpperCase()
}
