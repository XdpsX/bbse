import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page, PageColumns } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { LEAVE_WITHOUT_ASKING } from '@/hooks/use-unsaved-changes'
import { ProductClassification } from '../components/product-classification'
import { ProductFields } from '../components/product-fields'
import { useProductForm } from '../hooks/use-product-form'
import { useCreateProduct } from '../hooks/use-products'
import type { ProductDetails } from '../types/product'

const FORM_ID = 'product-form'

export function ProductCreatePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const createProduct = useCreateProduct()
  const { form, showErrors } = useProductForm()

  async function submit(details: ProductDetails) {
    try {
      const product = await createProduct.mutateAsync(details)
      toast.success(t('form.created'))
      navigate(`/products/${product.id}`, { replace: true, state: LEAVE_WITHOUT_ASKING })
    } catch (error) {
      showErrors(error)
    }
  }

  return (
    <Page
      title={t('list.new')}
      parents={[{ label: t('app.products'), path: '/products' }]}
      actions={
        <Button type="submit" form={FORM_ID} disabled={createProduct.isPending}>
          {t('form.create')}
        </Button>
      }
    >
      {createProduct.error && <ErrorAlert error={createProduct.error} />}
      <PageColumns
        main={
          <form id={FORM_ID} className="grid gap-4" onSubmit={form.handleSubmit(submit)} noValidate>
            <ProductFields form={form} isNew />
          </form>
        }
        side={<ProductClassification form={form} />}
      />
    </Page>
  )
}
