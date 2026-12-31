import { get, post, put } from '@/lib/api-client'
import type { Page } from '@/types/api'
import type {
  NewOptionGroup,
  NewVariant,
  OptionGroup,
  Product,
  ProductDetails,
  ProductSummary,
  Variant,
  VariantSummary,
} from '../types/product'

const BASE_PATH = '/backoffice/products'

export type ListQuery = { search: string; page: number; size: number }

export function listProducts({ search, page, size }: ListQuery) {
  const query = new URLSearchParams({ name: search, page: String(page), size: String(size) })
  return get<Page<ProductSummary>>(`${BASE_PATH}?${query}`)
}

export function listVariants({ search, page, size }: ListQuery) {
  const query = new URLSearchParams({ search, page: String(page), size: String(size) })
  return get<Page<VariantSummary>>(`/backoffice/product-variants?${query}`)
}

export function getProduct(id: string) {
  return get<Product>(`${BASE_PATH}/${encodeURIComponent(id)}`)
}

export function createProduct(details: ProductDetails) {
  return post<Product>(BASE_PATH, details)
}

export function updateProduct(id: number, details: ProductDetails) {
  return put<Product>(`${BASE_PATH}/${id}`, details)
}

export function addOptionGroup(productId: number, group: NewOptionGroup) {
  return post<OptionGroup>(`${BASE_PATH}/${productId}/option-groups`, group)
}

export function addVariants(productId: number, variants: NewVariant[]) {
  return post<Variant[]>(`${BASE_PATH}/${productId}/variants`, { variants })
}

export function setPublished(productId: number, published: boolean) {
  return post<void>(`${BASE_PATH}/${productId}/${published ? 'publish' : 'unpublish'}`)
}
