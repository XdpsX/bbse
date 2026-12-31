import { del, get, post, put } from '@/lib/api-client'
import type { Brand, BrandDetails } from '../types/brand'

const BASE_PATH = '/backoffice/brands'

/** Every brand, sorted by name. */
export function listBrands() {
  return get<Brand[]>(BASE_PATH)
}

export function getBrand(id: string) {
  return get<Brand>(`${BASE_PATH}/${encodeURIComponent(id)}`)
}

export function createBrand(details: BrandDetails) {
  return post<Brand>(BASE_PATH, details)
}

export function updateBrand(id: number, details: BrandDetails) {
  return put<Brand>(`${BASE_PATH}/${id}`, details)
}

export function deleteBrand(id: number) {
  return del(`${BASE_PATH}/${id}`)
}
