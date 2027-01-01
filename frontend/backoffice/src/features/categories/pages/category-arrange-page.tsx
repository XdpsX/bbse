import { useTranslation } from 'react-i18next'
import { PageLoading } from '@/components/page-loading'
import { CategoryArranger } from '../components/category-arranger'
import { useCategories } from '../hooks/use-categories'

export function CategoryArrangePage() {
  const { t } = useTranslation()
  const { data, error, refetch } = useCategories()

  if (!data) return <PageLoading title={t('categories.arrange')} error={error} onRetry={refetch} />
  return <CategoryArranger categories={data} />
}
