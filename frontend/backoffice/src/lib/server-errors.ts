import type { TFunction } from 'i18next'
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import { errorMessage, fieldErrorMessage } from '@/i18n/errors'
import { ApiError } from '@/lib/api-client'

/** Shows an API error on the inputs it is about. Errors about no input are left to the alert above the form. */
export function showServerErrors<Values extends FieldValues>(form: UseFormReturn<Values>, t: TFunction, error: unknown) {
  if (!(error instanceof ApiError)) return
  const values = form.getValues()
  if (error.code === 'SLUG_ALREADY_EXISTS' && 'slug' in values) {
    form.setError('slug' as Path<Values>, { message: errorMessage(t, error) }, { shouldFocus: true })
  }
  for (const fieldError of error.fieldErrors) {
    if (fieldError.field in values) {
      form.setError(fieldError.field as Path<Values>, { message: fieldErrorMessage(t, fieldError) })
    }
  }
}
