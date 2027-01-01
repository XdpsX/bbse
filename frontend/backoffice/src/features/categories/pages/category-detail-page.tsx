import { PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'
import { PageLoading } from '@/components/page-loading'
import { PageMenu } from '@/components/page-menu'
import { Button, buttonVariants } from '@/components/ui/button'
import { useLoadLatest, type Refetch } from '@/hooks/use-load-latest'
import { LEAVE_WITHOUT_ASKING, useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { showServerErrors } from '@/lib/server-errors'
import { cn } from '@/lib/utils'
import { CategoryFields } from '../components/category-fields'
import { useCategory, useDeleteCategory, useUpdateCategory } from '../hooks/use-categories'
import type { Category, CategoryDetails } from '../types/category'

const FORM_ID = 'category-form'

export function CategoryDetailPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: category, error, refetch } = useCategory(id)

  // A failed reload in the background must not take the form away.
  if (!category) return <PageLoading title={t('app.categories')} error={error} onRetry={refetch} />
  return <CategoryDetail key={category.id} category={category} refetch={refetch} />
}

function CategoryDetail({ category, refetch }: { category: Category; refetch: Refetch<Category> }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const updateCategory = useUpdateCategory(category.id)
  const deleteCategory = useDeleteCategory(category.id)
  const form = useForm<CategoryDetails>({ defaultValues: toDetails(category) })
  useUnsavedChanges(form.formState.isDirty)
  // The data can reload while the form is open, but the form still shows this version.
  const [version, setVersion] = useState(category.version)
  const loadLatest = useLoadLatest(refetch, (latest) => {
    form.reset(toDetails(latest))
    setVersion(latest.version)
    updateCategory.reset()
  })

  async function submit(details: CategoryDetails) {
    try {
      await updateCategory.mutateAsync({ ...details, version })
      toast.success(t('categories.updated'))
      navigate('/categories', { state: LEAVE_WITHOUT_ASKING })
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
          <Link to={`/categories/new?parent=${category.id}`} className={cn(buttonVariants({ variant: 'outline' }))}>
            <PlusIcon />
            {t('categories.addBelow')}
          </Link>
          <Button type="submit" form={FORM_ID} disabled={!form.formState.isDirty || updateCategory.isPending}>
            {t('form.update')}
          </Button>
          <PageMenu
            name={category.name}
            onDelete={() => deleteCategory.mutateAsync()}
            onDeleted={() => navigate('/categories', { replace: true, state: LEAVE_WITHOUT_ASKING })}
          />
        </>
      }
    >
      {updateCategory.error && <ErrorAlert error={updateCategory.error} onLoadLatest={loadLatest} />}
      <form id={FORM_ID} className="grid gap-4" onSubmit={form.handleSubmit(submit)} noValidate>
        <CategoryFields form={form} isNew={false} editedId={category.id} />
      </form>
    </Page>
  )
}

function toDetails(category: Category): CategoryDetails {
  return {
    name: category.name,
    slug: category.slug,
    parentId: category.parentId,
    visible: category.visible,
    seoTitle: category.seoTitle ?? '',
    seoDescription: category.seoDescription ?? '',
  }
}
