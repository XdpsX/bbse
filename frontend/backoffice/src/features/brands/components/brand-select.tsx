import { ReferenceSelect, type ReferenceSelectProps } from '@/components/reference-select'
import { useBrands } from '../hooks/use-brands'

export function BrandSelect(props: ReferenceSelectProps) {
  const { data } = useBrands()
  return <ReferenceSelect options={data?.map(({ id, name }) => ({ id, label: name }))} {...props} />
}
