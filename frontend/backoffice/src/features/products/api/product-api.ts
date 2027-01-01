import { del, get, post, put } from '@/lib/api-client'
import type { Page } from '@/types/api'
import type {
  EditedProduct,
  EditedVariant,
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

/** An empty filter matches every product. */
export type ProductQuery = ListQuery & { filters: Record<string, string> }

export function listProducts({ search, page, size, filters }: ProductQuery) {
  const query = new URLSearchParams({ name: search, page: String(page), size: String(size) })
  for (const [name, value] of Object.entries(filters)) {
    if (value !== '') query.set(name, value)
  }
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

export function updateProduct(id: number, details: EditedProduct) {
  return put<Product>(`${BASE_PATH}/${id}`, details)
}

export function deleteProduct(id: number) {
  return del(`${BASE_PATH}/${id}`)
}

export function addOptionGroup(productId: number, group: NewOptionGroup) {
  return post<OptionGroup>(`${BASE_PATH}/${productId}/option-groups`, group)
}

export function renameOptionGroup(productId: number, groupId: number, name: string) {
  return put<OptionGroup>(`${BASE_PATH}/${productId}/option-groups/${groupId}`, { name })
}

export function deleteOptionGroup(productId: number, groupId: number) {
  return del(`${BASE_PATH}/${productId}/option-groups/${groupId}`)
}

export function addOption(productId: number, groupId: number, name: string) {
  return post<OptionGroup>(`${BASE_PATH}/${productId}/option-groups/${groupId}/options`, { name })
}

export function renameOption(productId: number, groupId: number, optionId: number, name: string) {
  return put<OptionGroup>(`${BASE_PATH}/${productId}/option-groups/${groupId}/options/${optionId}`, { name })
}

export function deleteOption(productId: number, groupId: number, optionId: number) {
  return del(`${BASE_PATH}/${productId}/option-groups/${groupId}/options/${optionId}`)
}

export function addVariants(productId: number, variants: NewVariant[]) {
  return post<Variant[]>(`${BASE_PATH}/${productId}/variants`, { variants })
}

export function updateVariant(productId: number, variantId: number, details: EditedVariant) {
  return put<Variant>(`${BASE_PATH}/${productId}/variants/${variantId}`, details)
}

export function deleteVariant(productId: number, variantId: number) {
  return del(`${BASE_PATH}/${productId}/variants/${variantId}`)
}

export function setPublished(productId: number, published: boolean) {
  return post<void>(`${BASE_PATH}/${productId}/${published ? 'publish' : 'unpublish'}`)
}
