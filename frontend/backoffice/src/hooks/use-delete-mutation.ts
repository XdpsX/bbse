import { useMutation, useQueryClient } from '@tanstack/react-query'

/**
 * Deletes something that has its own page, then reloads the lists.
 * Open pages stay as they are, because the page of the deleted item would load it again and fail.
 */
export function useDeleteMutation(mutationFn: () => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ predicate: ({ queryKey }) => queryKey[1] !== 'detail' }),
  })
}
