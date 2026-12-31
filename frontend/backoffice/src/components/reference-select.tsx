import type { ComponentProps } from 'react'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'

type Props = Omit<ComponentProps<typeof NativeSelect>, 'value' | 'onChange'> & {
  value: number | null
  onChange: (id: number | null) => void
  /** Undefined while loading. */
  options?: { id: number; label: string }[]
  /** The choice that means none, or any when filtering. */
  emptyLabel: string
}

/** Chooses one item by its ID, or none. */
export function ReferenceSelect({ value, onChange, options, emptyLabel, ...props }: Props) {
  return (
    <NativeSelect
      {...props}
      disabled={!options}
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value === '' ? null : Number(event.target.value))}
    >
      <NativeSelectOption value="">{emptyLabel}</NativeSelectOption>
      {options?.map(({ id, label }) => (
        <NativeSelectOption key={id} value={id}>
          {label}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}

/** What a select built on this one lets its user set. */
export type ReferenceSelectProps = Omit<Props, 'options'>
