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
import { CategoryFields } from '../components/category-fields'
import { useCategory, useDeleteCategory, useUpdateCategory } from '../hooks/use-categories'
import type { Category, CategoryDetails } from '../types/category'

const FORM_ID = 'category-form'

export function CategoryDetailPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: category, error, refetch } = useCategory(id)

  if (error || !category) return <PageLoading title={t('app.categories')} error={error} onRetry={refetch} />
  return <CategoryDetail key={category.id} category={category} />
}

function CategoryDetail({ category }: { category: Category }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const updateCategory = useUpdateCategory(category.id)
  const deleteCategory = useDeleteCategory(category.id)
  const form = useForm<CategoryDetails>({
    defaultValues: {
      name: category.name,
      slug: category.slug,
      parentId: category.parentId,
      seoTitle: category.seoTitle ?? '',
      seoDescription: category.seoDescription ?? '',
    },
  })

  async function submit(details: CategoryDetails) {
    try {
      await updateCategory.mutateAsync(details)
      toast.success(t('categories.updated'))
      navigate('/categories')
    } catch (error) {
      showServerErrors(form, t, error)
    }
  }

  return (
    <Page
      title={category.name}
      parents={[{ label: t('app.categories'), path: '/categories' }]}
      actions={
        <>
          <Button type="submit" form={FORM_ID} disabled={!form.formState.isDirty || updateCategory.isPending}>
            {t('form.update')}
          </Button>
          <PageMenu
            name={category.name}
            onDelete={() => deleteCategory.mutateAsync()}
            onDeleted={() => navigate('/categories', { replace: true })}
          />
        </>
      }
    >
      {updateCategory.error && <ErrorAlert error={updateCategory.error} />}
      <form id={FORM_ID} className="grid gap-4" onSubmit={form.handleSubmit(submit)} noValidate>
        <CategoryFields form={form} isNew={false} editedId={category.id} />
      </form>
    </Page>
  )
}
