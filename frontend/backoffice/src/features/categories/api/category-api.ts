import { del, get, post, put } from '@/lib/api-client'
import type { Category, CategoryDetails } from '../types/category'

const BASE_PATH = '/backoffice/categories'

/** Every category, sorted by name. */
export function listCategories() {
  return get<Category[]>(BASE_PATH)
}

export function getCategory(id: string) {
  return get<Category>(`${BASE_PATH}/${encodeURIComponent(id)}`)
}

export function createCategory(details: CategoryDetails) {
  return post<Category>(BASE_PATH, details)
}

export function updateCategory(id: number, details: CategoryDetails) {
  return put<Category>(`${BASE_PATH}/${id}`, details)
}

export function deleteCategory(id: number) {
  return del(`${BASE_PATH}/${id}`)
}
