import { TriangleAlertIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/i18n/errors'

export function ErrorAlert({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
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
      </AlertDescription>
    </Alert>
  )
}
