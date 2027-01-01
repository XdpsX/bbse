import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Page, PageBlock } from '@/components/layout/page'
import { PageLoading } from '@/components/page-loading'
import { MissingVariantsDialog } from '../components/missing-variants-dialog'
import { OptionGroupDialog } from '../components/option-group-dialog'
import { OptionGroupEditor } from '../components/option-group-editor'
import { VariantSetup } from '../components/variant-setup'
import { VariantTable } from '../components/variant-table'
import { useProduct } from '../hooks/use-products'

export function ManageVariantsPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: product, error, refetch } = useProduct(id)

  // A failed reload in the background must not close an open dialog.
  if (!product) return <PageLoading title={t('app.products')} error={error} onRetry={refetch} />
  const { optionGroups, variants } = product
  const hasVariants = variants.length > 0
  return (
    <Page
      title={t('variants.manage')}
      parents={[
        { label: t('app.products'), path: '/products' },
        { label: product.name, path: `/products/${product.id}` },
      ]}
    >
      <PageBlock title={t('options.title')} description={hasVariants ? t('options.locked') : undefined}>
        <div className="grid gap-4">
          {optionGroups.length === 0 && <p className="text-muted-foreground">{t('options.none')}</p>}
          {optionGroups.map((group) => (
            <OptionGroupEditor key={group.id} productId={product.id} group={group} isInUse={hasVariants} />
          ))}
          <div className="empty:hidden">
            <OptionGroupDialog product={product} />
          </div>
        </div>
      </PageBlock>
      <PageBlock title={t('variants.title')}>
        {hasVariants ? (
          <div className="grid gap-4">
            <VariantTable product={product} isEditable />
            <div className="empty:hidden">
              <MissingVariantsDialog product={product} />
            </div>
          </div>
        ) : (
          <VariantSetup product={product} />
        )}
      </PageBlock>
    </Page>
  )
}
