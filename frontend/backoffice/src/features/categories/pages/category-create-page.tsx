import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { LEAVE_WITHOUT_ASKING, useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { showServerErrors } from '@/lib/server-errors'
import { CategoryFields } from '../components/category-fields'
import { useCategories, useCreateCategory } from '../hooks/use-categories'
import { useExpandedCategories } from '../hooks/use-expanded-categories'
import type { CategoryDetails } from '../types/category'
import { idsUpFrom } from '../utils/category-tree'

const FORM_ID = 'category-form'

export function CategoryCreatePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const createCategory = useCreateCategory()
  const { data: categories = [] } = useCategories()
  const { expand } = useExpandedCategories()
  const form = useForm<CategoryDetails>({
    defaultValues: {
      name: '',
      slug: '',
      parentId: Number(searchParams.get('parent')) || null,
      visible: true,
      seoTitle: '',
      seoDescription: '',
    },
  })
  useUnsavedChanges(form.formState.isDirty)

  async function submit(details: CategoryDetails) {
    try {
      await createCategory.mutateAsync(details)
      toast.success(t('categories.created'))
      // Opens the tree down to the new category.
      expand(idsUpFrom(categories, details.parentId))
      navigate('/categories', { replace: true, state: LEAVE_WITHOUT_ASKING })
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
