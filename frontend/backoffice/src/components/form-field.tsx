import type { ReactElement, ReactNode } from 'react'
import { cloneElement, useId } from 'react'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { requiredMark } from '@/lib/required-mark'

type InputProps = {
  id?: string
  'aria-invalid'?: boolean
  'aria-required'?: boolean
  'aria-describedby'?: string
}

type Props = {
  label: ReactNode
  required?: boolean
  hint?: ReactNode
  error?: string
  children: ReactElement<InputProps>
}

/** Connects a label, a hint and an error message to one input. */
export function FormField({ label, required, hint, error, children }: Props) {
  const id = useId()
  const messageId = `${id}-message`
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id} className={required ? `gap-0.5 ${requiredMark}` : undefined}>
        {label}
      </FieldLabel>
      {cloneElement(children, {
        id,
        'aria-invalid': Boolean(error),
        'aria-required': required,
        'aria-describedby': error || hint ? messageId : undefined,
      })}
      {error ? (
        <FieldError id={messageId}>{error}</FieldError>
      ) : (
        hint && <FieldDescription id={messageId}>{hint}</FieldDescription>
      )}
    </Field>
  )
}
