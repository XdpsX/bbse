import { TriangleAlertIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/i18n/errors'
import { ApiError } from '@/lib/api-client'

type Props = {
  error: unknown
  onRetry?: () => void
  /** Offered when a form was opened before someone else's change. Drops what was typed. */
  onLoadLatest?: () => void
}

export function ErrorAlert({ error, onRetry, onLoadLatest }: Props) {
  const { t } = useTranslation()
  return (
    <Alert variant="destructive">
      <TriangleAlertIcon />
      <AlertDescription className="flex flex-wrap items-center gap-3">
        {errorMessage(t, error)}
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            {t('app.retry')}
          </Button>
        )}
        {onLoadLatest && error instanceof ApiError && error.code === 'EDIT_CONFLICT' && (
          <Button type="button" variant="outline" size="sm" onClick={onLoadLatest}>
            {t('form.loadLatest')}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  )
}
