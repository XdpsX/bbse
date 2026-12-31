import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'
import { PageLoading } from '@/components/page-loading'
import { PageMenu } from '@/components/page-menu'
import { Button } from '@/components/ui/button'
import { showServerErrors } from '@/lib/server-errors'
import { BrandFields } from '../components/brand-fields'
import { useBrand, useDeleteBrand, useUpdateBrand } from '../hooks/use-brands'
import type { Brand, BrandDetails } from '../types/brand'

const FORM_ID = 'brand-form'

export function BrandDetailPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: brand, error, refetch } = useBrand(id)

  if (error || !brand) return <PageLoading title={t('app.brands')} error={error} onRetry={refetch} />
  return <BrandDetail key={brand.id} brand={brand} />
}

function BrandDetail({ brand }: { brand: Brand }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const updateBrand = useUpdateBrand(brand.id)
  const deleteBrand = useDeleteBrand(brand.id)
  const form = useForm<BrandDetails>({
    defaultValues: { name: brand.name, slug: brand.slug },
  })

  async function submit(details: BrandDetails) {
    try {
      await updateBrand.mutateAsync(details)
      toast.success(t('brands.updated'))
      navigate('/brands')
    } catch (error) {
      showServerErrors(form, t, error)
    }
  }

  return (
    <Page
      title={brand.name}
      parents={[{ label: t('app.brands'), path: '/brands' }]}
      actions={
        <>
          <Button type="submit" form={FORM_ID} disabled={!form.formState.isDirty || updateBrand.isPending}>
            {t('form.update')}
          </Button>
          <PageMenu
            name={brand.name}
            onDelete={() => deleteBrand.mutateAsync()}
            onDeleted={() => navigate('/brands', { replace: true })}
          />
        </>
      }
    >
      {updateBrand.error && <ErrorAlert error={updateBrand.error} />}
      <form id={FORM_ID} className="grid gap-4" onSubmit={form.handleSubmit(submit)} noValidate>
        <BrandFields form={form} isNew={false} />
      </form>
    </Page>
  )
}
