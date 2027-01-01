import { XIcon } from 'lucide-react'
import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { FormField } from '@/components/form-field'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { useAddOptionGroup } from '../hooks/use-products'

const MAX_LENGTH = 100

export function OptionGroupForm({ productId, onSaved }: { productId: number; onSaved: () => void }) {
  const { t } = useTranslation()
  const addOptionGroup = useAddOptionGroup(productId)
  const [name, setName] = useState('')
  const [options, setOptions] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const [errors, setErrors] = useState<{ name?: string; options?: string }>({})

  useUnsavedChanges(name !== '' || draft !== '' || options.length > 0)

  /** Returns the values including the one still being typed, or null if that one is a repeat. */
  function withDraft(): string[] | null {
    const value = draft.trim()
    if (value === '') return options
    if (options.some((option) => option.toLowerCase() === value.toLowerCase())) {
      setErrors({ options: t('options.duplicate', { name: value }) })
      return null
    }
    return [...options, value]
  }

  function addOnEnter(event: KeyboardEvent) {
    // Enter also confirms a word in input methods such as Vietnamese Telex.
    if (event.key !== 'Enter' || event.nativeEvent.isComposing || draft.trim() === '') return
    event.preventDefault()
    const values = withDraft()
    if (values) {
      setOptions(values)
      setDraft('')
      setErrors({})
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const values = withDraft()
    if (!values) return
    const newErrors = {
      name: name.trim() === '' ? t('validation.NOT_BLANK') : undefined,
      options: values.length === 0 ? t('options.valuesRequired') : undefined,
    }
    setErrors(newErrors)
    if (newErrors.name || newErrors.options) return
    try {
      await addOptionGroup.mutateAsync({ name, options: values })
      toast.success(t('options.saved'))
      onSaved()
    } catch {
      // The alert below shows the error.
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5" noValidate>
      {addOptionGroup.error && <ErrorAlert error={addOptionGroup.error} />}
      <div className="grid items-start gap-5 sm:grid-cols-[1fr_2fr]">
        <FormField label={t('options.name')} required error={errors.name}>
          <Input
            value={name}
            maxLength={MAX_LENGTH}
            placeholder={t('options.namePlaceholder')}
            onChange={(event) => setName(event.target.value)}
          />
        </FormField>
        <div className="grid gap-2">
          <FormField label={t('options.values')} required error={errors.options}>
            <Input
              value={draft}
              maxLength={MAX_LENGTH}
              placeholder={t('options.valuesPlaceholder')}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={addOnEnter}
            />
          </FormField>
          {options.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {options.map((option) => (
                <li key={option}>
                  <Badge variant="secondary">
                    {option}
                    <button
                      type="button"
                      aria-label={t('options.remove', { name: option })}
                      onClick={() => setOptions(options.filter((other) => other !== option))}
                    >
                      <XIcon className="size-3" />
                    </button>
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <Button type="submit" className="justify-self-end" disabled={addOptionGroup.isPending}>
        {t('options.save')}
      </Button>
    </form>
  )
}
