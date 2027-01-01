import { ChevronRightIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = { name: string; hasChildren: boolean; isExpanded: boolean; onToggle: () => void }

/** Opens and closes one category of the tree. Leaves an empty space when there is nothing below it. */
export function ExpandButton({ name, hasChildren, isExpanded, onToggle }: Props) {
  const { t } = useTranslation()
  if (!hasChildren) return <span className="size-7 shrink-0" />
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t(isExpanded ? 'categories.collapse' : 'categories.expand', { name })}
      aria-expanded={isExpanded}
      className="shrink-0 aria-expanded:bg-transparent"
      onClick={onToggle}
    >
      <ChevronRightIcon className={cn('transition-transform', isExpanded && 'rotate-90')} />
    </Button>
  )
}
