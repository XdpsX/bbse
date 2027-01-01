import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MeasuringStrategy,
  PointerSensor,
  useSensor,
  useSensors,
  type KeyboardCoordinateGetter,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Page } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { LEAVE_WITHOUT_ASKING, useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { useArrangeCategories } from '../hooks/use-categories'
import { useExpandedCategories } from '../hooks/use-expanded-categories'
import type { Category, Place } from '../types/category'
import { findDrop, movePlace } from '../utils/arrange'
import { flattenTree, expandedNodes } from '../utils/category-tree'
import { ArrangeRow, INDENT_PX } from './arrange-row'

type Drag = { activeId: number; overId: number; offsetX: number }

const toPlace = ({ id, parentId }: Place): Place => ({ id, parentId })

/** Left and right change the depth. Up and down move between rows. */
const moveByKey: KeyboardCoordinateGetter = (event, context) => {
  const step = { ArrowLeft: -INDENT_PX, ArrowRight: INDENT_PX }[event.code]
  if (step === undefined) return sortableKeyboardCoordinates(event, context)
  event.preventDefault()
  return { ...context.currentCoordinates, x: context.currentCoordinates.x + step }
}

/** Drags categories to another place. Nothing is saved until the admin says so. */
export function CategoryArranger({ categories }: { categories: Category[] }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const arrangeCategories = useArrangeCategories()
  const { expandedIds, expand, toggle } = useExpandedCategories()
  // The list can reload meanwhile, but the API must know which tree the admin started from.
  const [before] = useState(() => flattenTree(categories).map(({ category }) => toPlace(category)))
  const [byId] = useState(() => new Map(categories.map((category) => [category.id, category])))
  const [places, setPlaces] = useState(before)
  const [drag, setDrag] = useState<Drag | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: moveByKey }),
  )

  const nodes = flattenTree(places.map(({ id, parentId }) => ({ ...byId.get(id)!, parentId })))
  const after = nodes.map(({ category }) => toPlace(category))
  const isChanged = JSON.stringify(after) !== JSON.stringify(before)
  useUnsavedChanges(isChanged)

  // What is below the dragged category moves with it, so it is not a place to drop on.
  const shownIds = new Set(expandedIds)
  if (drag) shownIds.delete(drag.activeId)
  const shown = expandedNodes(nodes, shownIds)
  const drop = drag && findDrop(shown, drag.activeId, drag.overId, Math.round(drag.offsetX / INDENT_PX))

  function close() {
    navigate('/categories', { state: LEAVE_WITHOUT_ASKING })
  }

  function finishDrag() {
    if (drag && drop) {
      setPlaces(movePlace(after, drag.activeId, drop))
      if (drop.parentId !== null) expand([drop.parentId])
    }
    setDrag(null)
  }

  async function save() {
    try {
      await arrangeCategories.mutateAsync({ before, after })
      toast.success(t('categories.arranged'))
      close()
    } catch {
      // The alert below shows the error.
    }
  }

  const nameOf = (id: string | number) => byId.get(Number(id))?.name ?? ''
  return (
    <Page
      title={t('categories.arrange')}
      parents={[{ label: t('app.categories'), path: '/categories' }]}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={close}>
            {t('app.cancel')}
          </Button>
          <Button disabled={!isChanged || arrangeCategories.isPending} onClick={save}>
            {t('app.save')}
          </Button>
        </div>
      }
    >
      {arrangeCategories.error && <ErrorAlert error={arrangeCategories.error} />}
      <p className="text-sm text-muted-foreground">{t('categories.arrangeHint')}</p>
      <Card className="gap-0 overflow-hidden py-0">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
          accessibility={{
            screenReaderInstructions: { draggable: t('categories.arrangeKeys') },
            announcements: {
              onDragStart: ({ active }) => t('categories.dragStarted', { name: nameOf(active.id) }),
              onDragOver: ({ active, over }) =>
                over ? t('categories.dragOver', { name: nameOf(active.id), over: nameOf(over.id) }) : undefined,
              onDragEnd: ({ active }) => t('categories.dragEnded', { name: nameOf(active.id) }),
              onDragCancel: ({ active }) => t('categories.dragCancelled', { name: nameOf(active.id) }),
            },
          }}
          onDragStart={({ active }) => setDrag({ activeId: Number(active.id), overId: Number(active.id), offsetX: 0 })}
          onDragMove={({ delta, over }) =>
            setDrag((current) => current && { ...current, offsetX: delta.x, overId: Number(over?.id ?? current.overId) })
          }
          onDragEnd={finishDrag}
          onDragCancel={() => setDrag(null)}
        >
          <SortableContext items={shown.map(({ category }) => category.id)} strategy={verticalListSortingStrategy}>
            <ul className="divide-y">
              {shown.map((node) => (
                <ArrangeRow
                  key={node.category.id}
                  node={node}
                  depth={drop && node.category.id === drag.activeId ? drop.depth : node.depth}
                  isExpanded={shownIds.has(node.category.id)}
                  onToggle={() => toggle(node.category.id)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      </Card>
    </Page>
  )
}
