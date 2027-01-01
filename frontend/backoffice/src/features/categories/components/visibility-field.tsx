import { useId } from 'react'
import { useController, useWatch, type Control } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FieldDescription } from '@/components/ui/field'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useCategories } from '../hooks/use-categories'
import type { CategoryDetails } from '../types/category'
import { flattenTree } from '../utils/category-tree'

/** Warns when the switch alone is not enough, because the chosen parent is hidden. */
export function VisibilityField({ control }: { control: Control<CategoryDetails> }) {
  const { t } = useTranslation()
  const id = useId()
  const { field } = useController({ control, name: 'visible' })
  const parentId = useWatch({ control, name: 'parentId' })
  const { data = [] } = useCategories()
  const parent = flattenTree(data).find(({ category }) => category.id === parentId)
  const isParentHidden = parent !== undefined && parent.visibility !== 'visible'
  return (
    <div className="grid gap-2">
      <div className="flex items-center gap-2">
        <Switch
          id={id}
          aria-describedby={`${id}-hint`}
          checked={field.value}
          onCheckedChange={field.onChange}
          onBlur={field.onBlur}
        />
        <Label htmlFor={id}>{t('categories.visible')}</Label>
      </div>
      <FieldDescription id={`${id}-hint`}>
        {isParentHidden ? t('categories.parentHidden', { name: parent.path }) : t('categories.visibleHint')}
      </FieldDescription>
    </div>
  )
}
