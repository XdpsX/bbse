import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Page, PageBlock } from '@/components/layout/page'
import { Badge } from '@/components/ui/badge'
import { MissingVariantsDialog } from '../components/missing-variants-dialog'
import { OptionGroupDialog } from '../components/option-group-dialog'
import { ProductLoading } from '../components/product-loading'
import { VariantSetup } from '../components/variant-setup'
import { VariantTable } from '../components/variant-table'
import { useProduct } from '../hooks/use-products'

export function ManageVariantsPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: product, error, refetch } = useProduct(id)

  if (error || !product) return <ProductLoading error={error} onRetry={refetch} />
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
            <dl key={group.id} className="grid gap-x-4 gap-y-2 sm:grid-cols-[1fr_3fr]">
              <div>
                <dt className="text-muted-foreground">{t('options.name')}</dt>
                <dd className="mt-1 font-medium wrap-anywhere">{group.name}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t('options.values')}</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {group.options.map((option) => (
                    <Badge key={option.id} variant="secondary">
                      {option.name}
                    </Badge>
                  ))}
                </dd>
              </div>
            </dl>
          ))}
          <div className="empty:hidden">
            <OptionGroupDialog product={product} />
          </div>
        </div>
      </PageBlock>
      <PageBlock title={t('variants.title')}>
        {hasVariants ? (
          <div className="grid gap-4">
            <VariantTable product={product} showOptions />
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
