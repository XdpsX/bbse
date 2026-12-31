import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as productApi from '../api/product-api'
import type { NewOptionGroup, NewVariant, ProductDetails } from '../types/product'

const PRODUCTS = 'products'

export function useProducts(params: productApi.ListQuery) {
  return useQuery({
    queryKey: [PRODUCTS, 'list', params],
    queryFn: () => productApi.listProducts(params),
    placeholderData: keepPreviousData,
  })
}

export function useVariants(params: productApi.ListQuery) {
  return useQuery({
    queryKey: [PRODUCTS, 'variants', params],
    queryFn: () => productApi.listVariants(params),
    placeholderData: keepPreviousData,
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: [PRODUCTS, 'detail', id],
    queryFn: () => productApi.getProduct(id),
  })
}

export function useCreateProduct() {
  return useProductMutation(productApi.createProduct)
}

export function useUpdateProduct(id: number) {
  return useProductMutation((details: ProductDetails) => productApi.updateProduct(id, details))
}

export function useAddOptionGroup(productId: number) {
  return useProductMutation((group: NewOptionGroup) => productApi.addOptionGroup(productId, group))
}

export function useAddVariants(productId: number) {
  return useProductMutation((variants: NewVariant[]) => productApi.addVariants(productId, variants))
}

export function useSetPublished(productId: number) {
  return useProductMutation((published: boolean) => productApi.setPublished(productId, published))
}

/** Reloads the list and the open product after a change, and finishes once they are up to date. */
function useProductMutation<Input, Output>(mutationFn: (input: Input) => Promise<Output>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: Input) => mutationFn(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [PRODUCTS] }),
  })
}
