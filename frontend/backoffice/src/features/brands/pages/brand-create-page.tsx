import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { LEAVE_WITHOUT_ASKING, useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { showServerErrors } from '@/lib/server-errors'
import { BrandFields } from '../components/brand-fields'
import { useCreateBrand } from '../hooks/use-brands'
import type { BrandDetails } from '../types/brand'

const FORM_ID = 'brand-form'

export function BrandCreatePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const createBrand = useCreateBrand()
  const form = useForm<BrandDetails>({
    defaultValues: { name: '', slug: '', seoTitle: '', seoDescription: '' },
  })
  useUnsavedChanges(form.formState.isDirty)

  async function submit(details: BrandDetails) {
    try {
      await createBrand.mutateAsync(details)
      toast.success(t('brands.created'))
      navigate('/brands', { replace: true, state: LEAVE_WITHOUT_ASKING })
    } catch (error) {
      showServerErrors(form, t, error)
    }
  }

  return (
    <Page
      title={t('brands.new')}
      parents={[{ label: t('app.brands'), path: '/brands' }]}
      actions={
        <Button type="submit" form={FORM_ID} disabled={createBrand.isPending}>
          {t('form.create')}
        </Button>
      }
    >
      {createBrand.error && <ErrorAlert error={createBrand.error} />}
      <form id={FORM_ID} className="grid gap-4" onSubmit={form.handleSubmit(submit)} noValidate>
        <BrandFields form={form} isNew />
      </form>
    </Page>
  )
}
