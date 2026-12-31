import type { TFunction } from 'i18next'
import { ApiError } from '@/lib/api-client'
import type { FieldError } from '@/types/api'

/**
 * Translates the error code. Params are absent when the database caught the problem,
 * so every code has a sentence without them and may have a "_params" sentence that uses them.
 */
export function errorMessage(t: TFunction, error: unknown): string {
  if (!(error instanceof ApiError)) {
    return t('errors.UNKNOWN', { code: 'CLIENT' })
  }
  const hasParams = Object.keys(error.params).length > 0
  const keys = [`errors.${error.code}`, 'errors.UNKNOWN']
  if (hasParams) {
    keys.unshift(`errors.${error.code}_params`)
  }
  return t(keys, { ...asText(error.params), code: error.code })
}

export function fieldErrorMessage(t: TFunction, error: FieldError): string {
  return t([`validation.${error.code}`, 'validation.INVALID'], asText(error.params))
}

function asText(params: Record<string, unknown>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(params).map(([name, value]) => [name, Array.isArray(value) ? value.join(', ') : String(value)]),
  )
}
