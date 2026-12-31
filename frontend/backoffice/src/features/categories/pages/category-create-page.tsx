import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { showServerErrors } from '@/lib/server-errors'
import { CategoryFields } from '../components/category-fields'
import { useCreateCategory } from '../hooks/use-categories'
import type { CategoryDetails } from '../types/category'

const FORM_ID = 'category-form'

export function CategoryCreatePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const createCategory = useCreateCategory()
  const form = useForm<CategoryDetails>({
    defaultValues: { name: '', slug: '', parentId: null, seoTitle: '', seoDescription: '' },
  })

  async function submit(details: CategoryDetails) {
    try {
      await createCategory.mutateAsync(details)
      toast.success(t('categories.created'))
      navigate('/categories', { replace: true })
    } catch (error) {
      showServerErrors(form, t, error)
    }
  }

  return (
    <Page
      title={t('categories.new')}
      parents={[{ label: t('app.categories'), path: '/categories' }]}
      actions={
        <Button type="submit" form={FORM_ID} disabled={createCategory.isPending}>
          {t('form.create')}
        </Button>
      }
    >
      {createCategory.error && <ErrorAlert error={createCategory.error} />}
      <form id={FORM_ID} className="grid gap-4" onSubmit={form.handleSubmit(submit)} noValidate>
        <CategoryFields form={form} isNew />
      </form>
    </Page>
  )
}
