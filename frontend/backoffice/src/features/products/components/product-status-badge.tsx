import { useTranslation } from 'react-i18next'
import type { ProductStatus } from '../types/product'
import { Badge } from '@/components/ui/badge'

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  const { t } = useTranslation()
  return <Badge variant={status === 'PUBLISHED' ? 'default' : 'secondary'}>{t(`status.${status}`)}</Badge>
}
