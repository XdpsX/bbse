import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { groupDigits } from '@/lib/format'

type Props = Omit<ComponentProps<typeof Input>, 'value' | 'onChange'> & {
  /** Digits only, for example "150000". Shown as "150.000". */
  value: string
  onChange: (digits: string) => void
}

export function PriceInput({ value, onChange, ...props }: Props) {
  return (
    <Input
      inputMode="numeric"
      {...props}
      value={groupDigits(value)}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 12))}
    />
  )
}
