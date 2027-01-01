import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeleteMutation } from '@/hooks/use-delete-mutation'
import * as categoryApi from '../api/category-api'
import type { EditedCategory } from '../types/category'

const CATEGORIES = 'categories'

export function useCategories() {
  return useQuery({ queryKey: [CATEGORIES, 'list'], queryFn: categoryApi.listCategories })
}

/** An edit form must start with the current data, so nothing is kept from an earlier visit. */
export function useCategory(id: string) {
  return useQuery({
    queryKey: [CATEGORIES, 'detail', id],
    queryFn: () => categoryApi.getCategory(id),
    gcTime: 0,
  })
}

export function useCreateCategory() {
  return useSaveCategory(categoryApi.createCategory)
}

export function useUpdateCategory(id: number) {
  return useSaveCategory((details: EditedCategory) => categoryApi.updateCategory(id, details))
}

export function useDeleteCategory(id: number) {
  return useDeleteMutation(() => categoryApi.deleteCategory(id))
}

/** Reloads the tree after a failure too, because then someone else has usually changed it. */
export function useArrangeCategories() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: categoryApi.arrangeCategories,
    onSettled: () => queryClient.invalidateQueries({ queryKey: [CATEGORIES] }),
  })
}

/** Reloads products too, because they show the name of their category. */
function useSaveCategory<Details, Output>(mutationFn: (details: Details) => Promise<Output>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details: Details) => mutationFn(details),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
