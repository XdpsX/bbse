import { LockIcon, PencilIcon, RotateCcwIcon, type LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type Props = ComponentProps<typeof Input> & {
  isLocked: boolean
  onLockedChange: (locked: boolean) => void
  /** Makes the slug from the name again. */
  onReset: () => void
}

/** Locked until the admin asks to edit it, because links break when a slug changes. */
export function SlugInput({ isLocked, onLockedChange, onReset, ...props }: Props) {
  const { t } = useTranslation()
  return (
    <div className="flex gap-2">
      <Input {...props} readOnly={isLocked} className="flex-1 read-only:bg-muted read-only:text-muted-foreground" />
      <IconButton
        icon={isLocked ? PencilIcon : LockIcon}
        label={t(isLocked ? 'form.editSlug' : 'form.lockSlug')}
        onClick={() => onLockedChange(!isLocked)}
      />
      <IconButton icon={RotateCcwIcon} label={t('form.resetSlug')} onClick={onReset} />
    </div>
  )
}

function IconButton({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <Button type="button" variant="outline" size="icon" title={label} aria-label={label} onClick={onClick}>
      <Icon />
    </Button>
  )
}
