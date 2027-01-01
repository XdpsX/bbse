import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVerticalIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { CategoryNode } from '../utils/category-tree'
import { CategoryVisibilityBadge } from './category-visibility-badge'
import { ExpandButton } from './expand-button'

/** How far to drag sideways for one level. */
export const INDENT_PX = 24

type Props = {
  node: CategoryNode
  /** Differs from the depth of the node while it is dragged. */
  depth: number
  isExpanded: boolean
  onToggle: () => void
}

export function ArrangeRow({ node, depth, isExpanded, onToggle }: Props) {
  const { t } = useTranslation()
  const { category, hasChildren } = node
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: category.id,
  })
  return (
    <li
      ref={setNodeRef}
      // Only up and down: sideways is shown by the indent, which moves one level at a time.
      style={{ transform: CSS.Translate.toString(transform && { ...transform, x: 0 }), transition }}
      className={cn('bg-card', isDragging && 'relative z-10 shadow-md ring-2 ring-primary ring-inset')}
    >
      <div className="flex min-h-11 items-center gap-1 px-2" style={{ paddingLeft: 8 + depth * INDENT_PX }}>
        <Button
          ref={setActivatorNodeRef}
          type="button"
          variant="ghost"
          size="icon-sm"
          className="shrink-0 cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
          {...attributes}
          {...listeners}
          aria-label={t('categories.drag', { name: category.name })}
        >
          <GripVerticalIcon />
        </Button>
        <ExpandButton name={category.name} hasChildren={hasChildren} isExpanded={isExpanded} onToggle={onToggle} />
        <span className="min-w-0 text-sm font-medium wrap-anywhere">{category.name}</span>
        <CategoryVisibilityBadge visibility={node.visibility} />
      </div>
    </li>
  )
}
