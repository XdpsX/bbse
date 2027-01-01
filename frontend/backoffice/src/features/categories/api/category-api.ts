import { del, get, post, put } from '@/lib/api-client'
import type { Category, CategoryDetails, EditedCategory, Place } from '../types/category'

const BASE_PATH = '/backoffice/categories'

/** Every category. Those with the same parent are in the order to show them. */
export function listCategories() {
  return get<Category[]>(BASE_PATH)
}

export function getCategory(id: string) {
  return get<Category>(`${BASE_PATH}/${encodeURIComponent(id)}`)
}

export function createCategory(details: CategoryDetails) {
  return post<Category>(BASE_PATH, details)
}

export function updateCategory(id: number, details: EditedCategory) {
  return put<Category>(`${BASE_PATH}/${id}`, details)
}

/** Fails when the tree on the server is no longer the one before the changes. */
export function arrangeCategories(change: { before: Place[]; after: Place[] }) {
  return put<void>(`${BASE_PATH}/tree`, change)
}

export function deleteCategory(id: number) {
  return del(`${BASE_PATH}/${id}`)
}
