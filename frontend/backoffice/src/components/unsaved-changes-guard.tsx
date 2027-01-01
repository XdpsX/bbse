import { useContext, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useBlocker } from 'react-router'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { UnsavedChangesContext } from '@/hooks/use-unsaved-changes'

/** Asks before leaving a page with unsaved changes. The router allows one of these for the whole app. */
export function UnsavedChangesGuard() {
  const { t } = useTranslation()
  const sources = useContext(UnsavedChangesContext)

  const blocker = useBlocker(({ currentLocation, nextLocation, historyAction }) => {
    // Going back later to a page that was once opened this way must still ask.
    const isAllowed = historyAction !== 'POP' && nextLocation.state?.leaveWithoutAsking === true
    return sources.size > 0 && !isAllowed && currentLocation.pathname !== nextLocation.pathname
  })

  // Closing or reloading the tab. Browsers show their own text.
  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      if (sources.size > 0) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [sources])

  return (
    <Dialog open={blocker.state === 'blocked'} onOpenChange={() => blocker.reset?.()}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('unsaved.title')}</DialogTitle>
          <DialogDescription>{t('unsaved.description')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="destructive" onClick={() => blocker.proceed?.()}>
            {t('unsaved.leave')}
          </Button>
          <Button onClick={() => blocker.reset?.()}>{t('unsaved.stay')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
