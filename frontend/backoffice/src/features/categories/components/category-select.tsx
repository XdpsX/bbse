import { ReferenceSelect, type ReferenceSelectProps } from '@/components/reference-select'
import { useCategories } from '../hooks/use-categories'
import { flattenTreeWithout } from '../utils/category-tree'

type Props = ReferenceSelectProps & {
  /** Leaves out this category and those below it. */
  excludedId?: number
}

export function CategorySelect({ excludedId, ...props }: Props) {
  const { data } = useCategories()
  const options =
    data && flattenTreeWithout(data, excludedId).map(({ category, path }) => ({ id: category.id, label: path }))
  return <ReferenceSelect options={options} {...props} />
}
