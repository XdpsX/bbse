import { useTranslation } from 'react-i18next'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'

/** Stands in for a product page until the product arrives, or explains why it did not. */
export function ProductLoading({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { t } = useTranslation()
  return (
    <Page title={t('app.products')}>
      {error ? (
        <ErrorAlert error={error} onRetry={onRetry} />
      ) : (
        <p className="text-muted-foreground">{t('app.loading')}</p>
      )}
    </Page>
  )
}
