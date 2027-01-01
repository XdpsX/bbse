import { SettingsIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page, PageBlock, PageColumns } from '@/components/layout/page'
import { PageLoading } from '@/components/page-loading'
import { PageMenu } from '@/components/page-menu'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { useLoadLatest, type Refetch } from '@/hooks/use-load-latest'
import { LEAVE_WITHOUT_ASKING } from '@/hooks/use-unsaved-changes'
import { cn } from '@/lib/utils'
import { OptionGroupDialog } from '../components/option-group-dialog'
import { ProductClassification } from '../components/product-classification'
import { ProductFields } from '../components/product-fields'
import { PublishSwitch } from '../components/publish-switch'
import { VariantSetup } from '../components/variant-setup'
import { VariantTable } from '../components/variant-table'
import { useProductForm } from '../hooks/use-product-form'
import { useDeleteProduct, useProduct, useUpdateProduct } from '../hooks/use-products'
import type { Product, ProductDetails } from '../types/product'

const FORM_ID = 'product-form'

export function ProductDetailPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: product, error, refetch } = useProduct(id)

  // A failed reload in the background must not take the form away.
  if (!product) return <PageLoading title={t('app.products')} error={error} onRetry={refetch} />
  return <ProductDetail key={product.id} product={product} refetch={refetch} />
}

function ProductDetail({ product, refetch }: { product: Product; refetch: Refetch<Product> }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const updateProduct = useUpdateProduct(product.id)
  const deleteProduct = useDeleteProduct(product.id)
  const { form, showErrors, markSaved } = useProductForm(product)
  // The data can reload while the form is open, but the form still shows this version.
  const [version, setVersion] = useState(product.version)
  const loadLatest = useLoadLatest(refetch, (latest) => {
    show(latest)
    updateProduct.reset()
  })
  const { optionGroups, variants } = product

  function show(current: Product) {
    markSaved(current)
    setVersion(current.version)
  }

  async function submit(details: ProductDetails) {
    try {
      show(await updateProduct.mutateAsync({ ...details, version }))
      toast.success(t('form.updated'))
    } catch (error) {
      showErrors(error)
    }
  }

  return (
    <Page
      title={product.name}
      parents={[{ label: t('app.products'), path: '/products' }]}
      actions={
        <>
          <PublishSwitch product={product} />
          <Button type="submit" form={FORM_ID} disabled={!form.formState.isDirty || updateProduct.isPending}>
            {t('form.update')}
          </Button>
          <PageMenu
            name={product.name}
            warning={variants.length > 0 ? t('delete.withVariants', { count: variants.length }) : undefined}
            onDelete={() => deleteProduct.mutateAsync()}
            onDeleted={() => navigate('/products', { replace: true, state: LEAVE_WITHOUT_ASKING })}
          />
        </>
      }
    >
      {updateProduct.error && <ErrorAlert error={updateProduct.error} onLoadLatest={loadLatest} />}
      <PageColumns
        main={
          <>
            <form id={FORM_ID} className="grid gap-4" onSubmit={form.handleSubmit(submit)} noValidate>
              <ProductFields form={form} isNew={false} />
            </form>
            {variants.length > 0 ? (
              <PageBlock
                title={t('variants.title')}
                action={
                  <Link
                    to={`/products/${product.id}/variants`}
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                  >
                    <SettingsIcon />
                    {t('variants.manage')}
                  </Link>
                }
              >
                <VariantTable product={product} />
              </PageBlock>
            ) : (
              <PageBlock title={t('variants.title')} description={t('detail.notVisible')}>
                <VariantSetup product={product} />
              </PageBlock>
            )}
          </>
        }
        side={
          <>
            <ProductClassification form={form} />
            {optionGroups.length > 0 && (
              <PageBlock title={t('options.title')}>
                <div className="flex flex-wrap items-center gap-1.5">
                  {optionGroups.map((group) => (
                    <Badge key={group.id} variant="secondary">
                      {group.name}
                    </Badge>
                  ))}
                </div>
                <div className="mt-3 empty:hidden">
                  <OptionGroupDialog product={product} />
                </div>
              </PageBlock>
            )}
          </>
        }
      />
    </Page>
  )
}
