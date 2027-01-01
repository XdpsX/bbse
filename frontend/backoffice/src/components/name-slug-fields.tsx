import { useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/form-field'
import { SlugInput } from '@/components/slug-input'
import { Input } from '@/components/ui/input'
import { useDelayedAction } from '@/hooks/use-delayed-action'
import { useFieldRules } from '@/hooks/use-field-rules'
import { slugify } from '@/lib/slugify'

const SLUG_DELAY_MS = 500

type Props = {
  /** The slug of something new follows its name. An existing one changes only on request. */
  isNew: boolean
}

/** The name and slug inputs of the form around them. */
export function NameSlugFields({ isNew }: Props) {
  const { t } = useTranslation()
  const { notBlank, maxLength } = useFieldRules()
  const { register, getValues, setValue, formState } = useFormContext<{ name: string; slug: string }>()
  const { errors, isSubmitted } = formState
  const [isLocked, setIsLocked] = useState(true)
  const [followsName, setFollowsName] = useState(isNew)
  const generation = useDelayedAction(generateSlug, SLUG_DELAY_MS)

  function generateSlug() {
    setValue('slug', slugify(getValues('name')), { shouldDirty: true, shouldValidate: isSubmitted })
  }

  function changeLock(locked: boolean) {
    if (!locked) {
      generation.flush()
      setFollowsName(false)
    }
    setIsLocked(locked)
  }

  function resetSlug() {
    generation.cancel()
    generateSlug()
    setIsLocked(true)
    setFollowsName(isNew)
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      <FormField label={t('fields.name')} required error={errors.name?.message}>
        <Input
          autoFocus={isNew}
          onKeyDown={(event) => {
            // Enter sends the form, and leaving the input is how the button is reached. Neither may see an old slug.
            if (event.key === 'Enter') generation.flush()
          }}
          {...register('name', {
            validate: notBlank,
            maxLength: maxLength(255),
            onChange: () => {
              if (followsName) generation.schedule()
            },
            onBlur: () => generation.flush(),
          })}
        />
      </FormField>
      <FormField label={t('fields.slug')} required error={errors.slug?.message}>
        <SlugInput
          isLocked={isLocked}
          onLockedChange={changeLock}
          onReset={resetSlug}
          {...register('slug', {
            validate: notBlank,
            maxLength: maxLength(255),
            pattern: { value: /^[a-z0-9]+(-[a-z0-9]+)*$/, message: t('validation.PATTERN') },
          })}
        />
      </FormField>
    </div>
  )
}
