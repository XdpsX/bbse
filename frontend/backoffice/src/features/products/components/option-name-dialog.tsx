import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { ErrorAlert } from '@/components/error-alert'
import { FormField } from '@/components/form-field'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useFieldRules } from '@/hooks/use-field-rules'
import { showServerErrors } from '@/lib/server-errors'

type Props = {
  title: string
  initialName?: string
  onSave: (name: string) => Promise<unknown>
  onClose: () => void
}

/** Asks for the name of an option group or of one of its values. Rendered only while open. */
export function OptionNameDialog({ title, initialName = '', onSave, onClose }: Props) {
  const { t } = useTranslation()
  const { notBlank } = useFieldRules()
  const form = useForm({ defaultValues: { name: initialName } })
  const [serverError, setServerError] = useState<unknown>(null)
  const { register, formState, handleSubmit } = form
  const { errors, isSubmitting } = formState

  async function submit({ name }: { name: string }) {
    try {
      await onSave(name)
      onClose()
    } catch (error) {
      setServerError(error)
      showServerErrors(form, t, error)
    }
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="pr-6 leading-snug wrap-anywhere">{title}</DialogTitle>
        </DialogHeader>
        <form className="grid gap-5" onSubmit={handleSubmit(submit)} noValidate>
          {serverError !== null && <ErrorAlert error={serverError} />}
          <FormField label={t('options.name')} required error={errors.name?.message}>
            <Input maxLength={100} {...register('name', { validate: notBlank })} />
          </FormField>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {t('app.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
