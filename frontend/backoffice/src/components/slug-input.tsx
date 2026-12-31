import { LockIcon, PencilIcon, RefreshCwIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type Props = ComponentProps<typeof Input> & {
  isLocked: boolean
  onLockedChange: (locked: boolean) => void
  onRegenerate?: () => void
}

/** Locked until the admin asks to edit it, because links to the product break when its slug changes. */
export function SlugInput({ isLocked, onLockedChange, onRegenerate, ...props }: Props) {
  const { t } = useTranslation()
  const toggleLabel = t(isLocked ? 'form.editSlug' : 'form.lockSlug')
  return (
    <div className="flex gap-2">
      <Input {...props} readOnly={isLocked} className="flex-1 read-only:bg-muted read-only:text-muted-foreground" />
      {isLocked && onRegenerate && (
        <Button
          type="button"
          variant="outline"
          size="icon"
          title={t('form.regenerateSlug')}
          aria-label={t('form.regenerateSlug')}
          onClick={onRegenerate}
        >
          <RefreshCwIcon />
        </Button>
      )}
      <Button
        type="button"
        variant="outline"
        size="icon"
        title={toggleLabel}
        aria-label={toggleLabel}
        onClick={() => onLockedChange(!isLocked)}
      >
        {isLocked ? <PencilIcon /> : <LockIcon />}
      </Button>
    </div>
  )
}
