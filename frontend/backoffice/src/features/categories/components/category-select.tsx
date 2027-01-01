import { useTranslation } from 'react-i18next'
import { SearchSelect, type SearchSelectProps } from '@/components/search-select'
import { useCategories } from '../hooks/use-categories'
import { flattenTreeWithout } from '../utils/category-tree'

type Props = SearchSelectProps & {
  /** Leaves out this category and those below it. */
  excludedId?: number
}

export function CategorySelect({ excludedId, ...props }: Props) {
  const { t } = useTranslation()
  const { data } = useCategories()
  const options =
    data &&
    flattenTreeWithout(data, excludedId).map(({ category, path, visibility }) => ({
      id: category.id,
      label: visibility === 'visible' ? path : t('categories.hiddenOption', { path }),
    }))
  return <SearchSelect options={options} isLoading={!data} {...props} />
}
