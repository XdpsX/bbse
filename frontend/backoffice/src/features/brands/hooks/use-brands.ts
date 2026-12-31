import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeleteMutation } from '@/hooks/use-delete-mutation'
import * as brandApi from '../api/brand-api'
import type { BrandDetails } from '../types/brand'

const BRANDS = 'brands'

export function useBrands() {
  return useQuery({ queryKey: [BRANDS, 'list'], queryFn: brandApi.listBrands })
}

export function useBrand(id: string) {
  return useQuery({ queryKey: [BRANDS, 'detail', id], queryFn: () => brandApi.getBrand(id) })
}

export function useCreateBrand() {
  return useSaveBrand(brandApi.createBrand)
}

export function useUpdateBrand(id: number) {
  return useSaveBrand((details) => brandApi.updateBrand(id, details))
}

export function useDeleteBrand(id: number) {
  return useDeleteMutation(() => brandApi.deleteBrand(id))
}

/** Reloads products too, because they show the name of their brand. */
function useSaveBrand<Output>(mutationFn: (details: BrandDetails) => Promise<Output>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details: BrandDetails) => mutationFn(details),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
