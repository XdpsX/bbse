import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { errorMessage } from '@/i18n/errors'

export type Refetch<T> = () => Promise<{ data?: T; error: unknown }>

/** For a form that was refused because the data changed meanwhile: gets the data again and shows it. */
export function useLoadLatest<T>(refetch: Refetch<T>, show: (latest: T) => void) {
  const { t } = useTranslation()
  return async () => {
    const { data, error } = await refetch()
    if (error || !data) toast.error(errorMessage(t, error))
    else show(data)
  }
}
