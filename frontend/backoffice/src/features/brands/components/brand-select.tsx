import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SearchSelect, type SearchSelectProps } from '@/components/search-select'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useBrand, useBrands } from '../hooks/use-brands'

const SHOWN = 20

/** The server searches, because there can be many brands. */
export function BrandSelect(props: SearchSelectProps) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const search = useDebouncedValue(text).trim()
  const { data, isPlaceholderData } = useBrands({ search, page: 0, size: SHOWN })
  const options = data?.items.map(({ id, name }) => ({ id, label: name }))
  const isListed = options?.some(({ id }) => id === props.value)
  const { data: chosen } = useBrand(String(props.value), props.value !== null && data !== undefined && !isListed)

  return (
    <SearchSelect
      options={options}
      valueLabel={chosen?.name}
      onSearch={setText}
      isLoading={!data || isPlaceholderData || search !== text.trim()}
      note={data && data.totalItems > SHOWN ? t('select.more', { shown: SHOWN, total: data.totalItems }) : undefined}
      {...props}
    />
  )
}
