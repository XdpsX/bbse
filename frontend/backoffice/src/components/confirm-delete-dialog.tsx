import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Shown in the question, for example the product name. */
  name: string
  /** What else is lost. */
  warning?: string
  onDelete: () => Promise<unknown>
  onDeleted?: () => void
}

/** Asks before deleting. Stays open and explains when the API refuses. */
export function ConfirmDeleteDialog({ open, onOpenChange, name, warning, onDelete, onDeleted }: Props) {
  const { t } = useTranslation()
  const [error, setError] = useState<unknown>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  function changeOpen(newOpen: boolean) {
    setError(null)
    onOpenChange(newOpen)
  }

  async function confirm() {
    setIsDeleting(true)
    setError(null)
    try {
      await onDelete()
      toast.success(t('delete.done', { name }))
      changeOpen(false)
      onDeleted?.()
    } catch (failure) {
      setError(failure)
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="leading-snug wrap-anywhere">{t('delete.question', { name })}</DialogTitle>
          <DialogDescription>
            {warning} {t('delete.permanent')}
          </DialogDescription>
        </DialogHeader>
        {error !== null && <ErrorAlert error={error} />}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{t('app.cancel')}</DialogClose>
          <Button variant="destructive" disabled={isDeleting} onClick={confirm}>
            {t('delete.action')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
