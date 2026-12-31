export type ErrorParams = Record<string, unknown>

export type FieldError = {
  field: string
  code: string
  params: ErrorParams
}

/** One page of a list. Pages start at 0. */
export type Page<T> = {
  items: T[]
  page: number
  size: number
  totalItems: number
  totalPages: number
}
