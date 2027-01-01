import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'
import { PageLoading } from '@/components/page-loading'
import { PageMenu } from '@/components/page-menu'
import { Button } from '@/components/ui/button'
import { useLoadLatest, type Refetch } from '@/hooks/use-load-latest'
import { LEAVE_WITHOUT_ASKING, useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { showServerErrors } from '@/lib/server-errors'
import { BrandFields } from '../components/brand-fields'
import { useBrand, useDeleteBrand, useUpdateBrand } from '../hooks/use-brands'
import type { Brand, BrandDetails } from '../types/brand'

const FORM_ID = 'brand-form'

export function BrandDetailPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: brand, error, refetch } = useBrand(id)

  // A failed reload in the background must not take the form away.
  if (!brand) return <PageLoading title={t('app.brands')} error={error} onRetry={refetch} />
  return <BrandDetail key={brand.id} brand={brand} refetch={refetch} />
}

function BrandDetail({ brand, refetch }: { brand: Brand; refetch: Refetch<Brand> }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const updateBrand = useUpdateBrand(brand.id)
  const deleteBrand = useDeleteBrand(brand.id)
  const form = useForm<BrandDetails>({ defaultValues: toDetails(brand) })
  useUnsavedChanges(form.formState.isDirty)
  // The data can reload while the form is open, but the form still shows this version.
  const [version, setVersion] = useState(brand.version)
  const loadLatest = useLoadLatest(refetch, (latest) => {
    form.reset(toDetails(latest))
    setVersion(latest.version)
    updateBrand.reset()
  })

  async function submit(details: BrandDetails) {
    try {
      await updateBrand.mutateAsync({ ...details, version })
      toast.success(t('brands.updated'))
      navigate('/brands', { state: LEAVE_WITHOUT_ASKING })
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
            onDeleted={() => navigate('/brands', { replace: true, state: LEAVE_WITHOUT_ASKING })}
          />
        </>
      }
    >
      {updateBrand.error && <ErrorAlert error={updateBrand.error} onLoadLatest={loadLatest} />}
      <form id={FORM_ID} className="grid gap-4" onSubmit={form.handleSubmit(submit)} noValidate>
        <BrandFields form={form} isNew={false} />
      </form>
    </Page>
  )
}

function toDetails(brand: Brand): BrandDetails {
  return {
    name: brand.name,
    slug: brand.slug,
    seoTitle: brand.seoTitle ?? '',
    seoDescription: brand.seoDescription ?? '',
  }
}
