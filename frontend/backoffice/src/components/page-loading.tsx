import { useTranslation } from 'react-i18next'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'

type Props = { title: string; error: unknown; onRetry: () => void }

/** Stands in for a page until its data arrives, or explains why it did not. */
export function PageLoading({ title, error, onRetry }: Props) {
  const { t } = useTranslation()
  return (
    <Page title={title}>
      {error ? (
        <ErrorAlert error={error} onRetry={onRetry} />
      ) : (
        <p className="text-muted-foreground">{t('app.loading')}</p>
      )}
    </Page>
  )
}
