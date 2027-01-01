import { EyeOffIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import type { CategoryVisibility } from '../utils/category-tree'

/** Shows nothing for a category that customers can see. */
export function CategoryVisibilityBadge({ visibility }: { visibility: CategoryVisibility }) {
  const { t } = useTranslation()
  if (visibility === 'visible') return null
  return (
    <Badge variant={visibility === 'hidden' ? 'secondary' : 'outline'} className="shrink-0">
      <EyeOffIcon />
      {t(visibility === 'hidden' ? 'categories.hidden' : 'categories.hiddenByParent')}
    </Badge>
  )
}
