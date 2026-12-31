import { LayersIcon, PackageIcon, type LucideIcon } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import type { Product } from '../types/product'
import { allCombinations } from '../utils/combinations'
import { OptionGroupDialog } from './option-group-dialog'
import { VariantForm } from './variant-form'

/** The first variants of a product: choose between one variant and options, then fill in the table. */
export function VariantSetup({ product }: { product: Product }) {
  const { t } = useTranslation()
  const [isSimple, setIsSimple] = useState(false)
  const { optionGroups } = product

  if (optionGroups.length === 0 && !isSimple) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        <Choice
          icon={PackageIcon}
          title={t('variants.simple')}
          description={t('variants.simpleHint')}
          onClick={() => setIsSimple(true)}
        />
        <OptionGroupDialog
          product={product}
          trigger={
            <Choice icon={LayersIcon} title={t('variants.withOptions')} description={t('variants.withOptionsHint')} />
          }
        />
      </div>
    )
  }
  return (
    <VariantForm
      // New options change the rows, so the form starts over.
      key={optionGroups.map((group) => group.id).join()}
      product={product}
      combinations={allCombinations(optionGroups)}
      onBack={optionGroups.length === 0 ? () => setIsSimple(false) : undefined}
    />
  )
}

type ChoiceProps = ComponentProps<'button'> & { icon: LucideIcon; title: string; description: string }

function Choice({ icon: Icon, title, description, ...props }: ChoiceProps) {
  return (
    <button
      type="button"
      className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center transition-colors outline-none hover:border-primary hover:bg-accent focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      {...props}
    >
      <Icon className="size-8 text-muted-foreground" />
      <span className="font-medium">{title}</span>
      <span className="text-sm text-muted-foreground">{description}</span>
    </button>
  )
}
