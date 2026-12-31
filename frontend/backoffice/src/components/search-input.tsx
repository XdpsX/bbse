import { useEffect, useRef } from 'react'
import { Input } from '@/components/ui/input'

const DELAY_MS = 300

type Props = { value: string; label: string; onSearch: (text: string) => void }

/** Searches shortly after the admin stops typing. */
export function SearchInput({ value, label, onSearch }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // The address can change without typing, for example with the back button.
  useEffect(() => {
    if (input.current && input.current !== document.activeElement) {
      input.current.value = value
    }
  }, [value])

  return (
    <Input
      ref={input}
      type="search"
      className="w-full sm:w-64"
      defaultValue={value}
      aria-label={label}
      placeholder={label}
      onChange={(event) => {
        const text = event.target.value.trim()
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => onSearch(text), DELAY_MS)
      }}
    />
  )
}
