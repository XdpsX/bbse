import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useDeleteMutation } from '@/hooks/use-delete-mutation'
import * as categoryApi from '../api/category-api'
import type { CategoryDetails } from '../types/category'

const CATEGORIES = 'categories'

export function useCategories() {
  return useQuery({ queryKey: [CATEGORIES, 'list'], queryFn: categoryApi.listCategories })
}

export function useCategory(id: string) {
  return useQuery({ queryKey: [CATEGORIES, 'detail', id], queryFn: () => categoryApi.getCategory(id) })
}

export function useCreateCategory() {
  return useSaveCategory(categoryApi.createCategory)
}

export function useUpdateCategory(id: number) {
  return useSaveCategory((details) => categoryApi.updateCategory(id, details))
}

export function useDeleteCategory(id: number) {
  return useDeleteMutation(() => categoryApi.deleteCategory(id))
}

/** Reloads products too, because they show the name of their category. */
function useSaveCategory<Output>(mutationFn: (details: CategoryDetails) => Promise<Output>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (details: CategoryDetails) => mutationFn(details),
    onSuccess: () => queryClient.invalidateQueries(),
  })
}
