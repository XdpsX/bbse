import { del, get, post, put } from '@/lib/api-client'
import type { Page } from '@/types/api'
import type { Brand, BrandDetails, EditedBrand } from '../types/brand'

const BASE_PATH = '/backoffice/brands'

export type BrandQuery = { search: string; page: number; size: number }

/** Sorted by name. */
export function listBrands({ search, page, size }: BrandQuery) {
  const query = new URLSearchParams({ search, page: String(page), size: String(size) })
  return get<Page<Brand>>(`${BASE_PATH}?${query}`)
}

export function getBrand(id: string) {
  return get<Brand>(`${BASE_PATH}/${encodeURIComponent(id)}`)
}

export function createBrand(details: BrandDetails) {
  return post<Brand>(BASE_PATH, details)
}

export function updateBrand(id: number, details: EditedBrand) {
  return put<Brand>(`${BASE_PATH}/${id}`, details)
}

export function deleteBrand(id: number) {
  return del(`${BASE_PATH}/${id}`)
}
