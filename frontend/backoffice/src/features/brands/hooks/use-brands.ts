import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeleteMutation } from '@/hooks/use-delete-mutation'
import * as brandApi from '../api/brand-api'
import type { EditedBrand } from '../types/brand'

const BRANDS = 'brands'

export function useBrands(params: brandApi.BrandQuery) {
  return useQuery({
    queryKey: [BRANDS, 'list', params],
    queryFn: () => brandApi.listBrands(params),
    placeholderData: keepPreviousData,
  })
}

/** An edit form must start with the current data, so nothing is kept from an earlier visit. */
export function useBrand(id: string, enabled = true) {
  return useQuery({
    queryKey: [BRANDS, 'detail', id],
    queryFn: () => brandApi.getBrand(id),
    gcTime: 0,
    enabled,
  })
}

export function useCreateBrand() {
  return useSaveBrand(brandApi.createBrand)
}

export function useUpdateBrand(id: number) {
  return useSaveBrand((details: EditedBrand) => brandApi.updateBrand(id, details))
}

export function useDeleteBrand(id: number) {
  return useDeleteMutation(() => brandApi.deleteBrand(id))
}

/** Reloads products too, because they show the name of their brand. */
function useSaveBrand<Details, Output>(mutationFn: (details: Details) => Promise<Output>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details: Details) => mutationFn(details),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
