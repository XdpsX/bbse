import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeleteMutation } from '@/hooks/use-delete-mutation'
import * as productApi from '../api/product-api'
import type { EditedProduct, EditedVariant, NewOptionGroup, NewVariant } from '../types/product'

const PRODUCTS = 'products'

export function useProducts(params: productApi.ProductQuery) {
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

/** An edit form must start with the current data, so nothing is kept from an earlier visit. */
export function useProduct(id: string) {
  return useQuery({
    queryKey: [PRODUCTS, 'detail', id],
    queryFn: () => productApi.getProduct(id),
    gcTime: 0,
  })
}

export function useCreateProduct() {
  return useProductMutation(productApi.createProduct)
}

export function useUpdateProduct(id: number) {
  return useProductMutation((details: EditedProduct) => productApi.updateProduct(id, details))
}

export function useDeleteProduct(id: number) {
  return useDeleteMutation(() => productApi.deleteProduct(id))
}

export function useAddOptionGroup(productId: number) {
  return useProductMutation((group: NewOptionGroup) => productApi.addOptionGroup(productId, group))
}

/** The changes to one existing group. Each finishes once the open product is up to date. */
export function useOptionGroupEditing(productId: number, groupId: number) {
  const { mutateAsync } = useProductMutation((change: () => Promise<unknown>) => change())
  return {
    renameGroup: (name: string) => mutateAsync(() => productApi.renameOptionGroup(productId, groupId, name)),
    deleteGroup: () => mutateAsync(() => productApi.deleteOptionGroup(productId, groupId)),
    addOption: (name: string) => mutateAsync(() => productApi.addOption(productId, groupId, name)),
    renameOption: (optionId: number, name: string) =>
      mutateAsync(() => productApi.renameOption(productId, groupId, optionId, name)),
    deleteOption: (optionId: number) => mutateAsync(() => productApi.deleteOption(productId, groupId, optionId)),
  }
}

export function useAddVariants(productId: number) {
  return useProductMutation((variants: NewVariant[]) => productApi.addVariants(productId, variants))
}

export function useUpdateVariant(productId: number, variantId: number) {
  return useProductMutation((details: EditedVariant) => productApi.updateVariant(productId, variantId, details))
}

export function useDeleteVariant(productId: number) {
  return useProductMutation((variantId: number) => productApi.deleteVariant(productId, variantId))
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
