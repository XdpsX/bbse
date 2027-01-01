import { Combobox } from '@base-ui/react/combobox'
import { CheckIcon, ChevronDownIcon } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type Option = { id: number | null; label: string }

/** What a select built on this one lets its user set. */
export type SearchSelectProps = Omit<ComponentProps<typeof Button>, 'value' | 'onChange'> & {
  value: number | null
  onChange: (id: number | null) => void
  /** The choice that means none, or any when filtering. */
  emptyLabel: string
}

type Props = SearchSelectProps & {
  options?: Option[]
  /** The options may be outdated or missing. */
  isLoading: boolean
  /** Needed when the chosen item may not be among the options. */
  valueLabel?: string
  /** For loading other options from the server. Those already here are searched in any case. */
  onSearch?: (text: string) => void
  /** Shown below the options, for example that there are more. */
  note?: string
}

/** A select with a search box, for lists that are too long to look through. */
export function SearchSelect({
  value,
  onChange,
  emptyLabel,
  options = [],
  isLoading,
  valueLabel,
  onSearch,
  note,
  className,
  ...triggerProps
}: Props) {
  const { t } = useTranslation()
  const [text, setText] = useState('')
  const none: Option = { id: null, label: emptyLabel }
  const chosen: Option =
    value === null
      ? none
      : { id: value, label: options.find((option) => option.id === value)?.label ?? valueLabel ?? '…' }

  return (
    <Combobox.Root<Option>
      items={text === '' ? [none, ...options] : options}
      value={chosen}
      onValueChange={(option) => onChange(option?.id ?? null)}
      itemToStringLabel={(option) => option.label}
      isItemEqualToValue={(option, other) => option.id === other.id}
      onInputValueChange={(value) => {
        setText(value)
        onSearch?.(value)
      }}
      autoHighlight
    >
      <Combobox.Trigger
        render={
          <Button variant="outline" className={cn('justify-between font-normal', className)} {...triggerProps} />
        }
      >
        <span className="truncate">{chosen.label}</span>
        <ChevronDownIcon className="text-muted-foreground" />
      </Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner className="isolate z-50 outline-none" sideOffset={4} align="start">
          <Combobox.Popup className="flex max-h-(--available-height) w-(--anchor-width) min-w-60 flex-col rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none">
            <div className="border-b p-1.5">
              <Combobox.Input render={<Input />} aria-label={t('select.search')} placeholder={t('select.search')} />
            </div>
            <Combobox.List className="max-h-72 overflow-y-auto p-1 empty:p-0">
              {(option: Option) => (
                <Combobox.Item
                  key={option.id ?? 'none'}
                  value={option}
                  className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  <span className={cn('min-w-0 flex-1 wrap-anywhere', option.id === null && 'text-muted-foreground')}>
                    {option.label}
                  </span>
                  <Combobox.ItemIndicator>
                    <CheckIcon className="size-4" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
            <Combobox.Status className="px-3 py-2 text-xs text-muted-foreground empty:hidden">
              {isLoading ? t('app.loading') : note}
            </Combobox.Status>
            <Combobox.Empty className="p-3 text-center text-sm text-muted-foreground empty:hidden">
              {!isLoading && t('select.noResult')}
            </Combobox.Empty>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
