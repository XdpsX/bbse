import { ChevronDownIcon, EllipsisVerticalIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useOptionGroupEditing } from '../hooks/use-products'
import type { OptionGroup } from '../types/product'
import { OptionNameDialog } from './option-name-dialog'

type Item = { id: number; name: string }
type OpenDialog =
  | { kind: 'renameGroup' | 'deleteGroup' | 'addOption' }
  | { kind: 'renameOption' | 'deleteOption'; option: Item }

type Props = {
  productId: number
  group: OptionGroup
  /** A group in use by variants can only be renamed. */
  isInUse: boolean
}

/** One option group with its values. Each name opens a menu to rename or delete it. */
export function OptionGroupEditor({ productId, group, isInUse }: Props) {
  const { t } = useTranslation()
  const editing = useOptionGroupEditing(productId, group.id)
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const close = () => setDialog(null)

  return (
    <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[1fr_3fr]">
      <div>
        <dt className="text-muted-foreground">{t('options.name')}</dt>
        <dd className="mt-1 flex items-center gap-1 font-medium wrap-anywhere">
          {group.name}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-sm" aria-label={t('app.editItem', { name: group.name })} />}
            >
              <EllipsisVerticalIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setDialog({ kind: 'renameGroup' })}>
                {t('options.rename')}
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                disabled={isInUse}
                onClick={() => setDialog({ kind: 'deleteGroup' })}
              >
                {t('delete.action')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </dd>
      </div>
      <div>
        <dt className="text-muted-foreground">{t('options.values')}</dt>
        <dd className="mt-1 flex flex-wrap gap-1.5">
          {group.options.map((option) => (
            <DropdownMenu key={option.id}>
              <DropdownMenuTrigger render={<Button variant="secondary" size="sm" />}>
                {option.name}
                <ChevronDownIcon className="size-3 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setDialog({ kind: 'renameOption', option })}>
                  {t('options.rename')}
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setDialog({ kind: 'deleteOption', option })}
                >
                  {t('delete.action')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ))}
          <Button variant="outline" size="sm" onClick={() => setDialog({ kind: 'addOption' })}>
            <PlusIcon />
            {t('options.addValue')}
          </Button>
        </dd>
      </div>
      {dialog?.kind === 'renameGroup' && (
        <OptionNameDialog
          title={t('options.renameTitle', { name: group.name })}
          initialName={group.name}
          onSave={editing.renameGroup}
          onClose={close}
        />
      )}
      {dialog?.kind === 'addOption' && (
        <OptionNameDialog
          title={t('options.addValueTitle', { name: group.name })}
          onSave={editing.addOption}
          onClose={close}
        />
      )}
      {dialog?.kind === 'renameOption' && (
        <OptionNameDialog
          title={t('options.renameTitle', { name: dialog.option.name })}
          initialName={dialog.option.name}
          onSave={(name) => editing.renameOption(dialog.option.id, name)}
          onClose={close}
        />
      )}
      {dialog?.kind === 'deleteGroup' && (
        <ConfirmDeleteDialog open onOpenChange={close} name={group.name} onDelete={editing.deleteGroup} />
      )}
      {dialog?.kind === 'deleteOption' && (
        <ConfirmDeleteDialog
          open
          onOpenChange={close}
          name={dialog.option.name}
          onDelete={() => editing.deleteOption(dialog.option.id)}
        />
      )}
    </dl>
  )
}
