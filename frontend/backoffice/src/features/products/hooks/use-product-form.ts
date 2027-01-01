import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { showServerErrors } from '@/lib/server-errors'
import type { Product, ProductDetails } from '../types/product'

const EMPTY: ProductDetails = {
  name: '',
  slug: '',
  description: '',
  categoryId: null,
  brandId: null,
  seoTitle: '',
  seoDescription: '',
}

/** The form for everything but options and variants, used to create a product and to edit one. */
export function useProductForm(product?: Product) {
  const { t } = useTranslation()
  const form = useForm<ProductDetails>({ defaultValues: product ? toDetails(product) : EMPTY })
  useUnsavedChanges(form.formState.isDirty)

  /** Makes the saved product the new starting point, so the form counts as unchanged. */
  function markSaved(saved: Product) {
    form.reset(toDetails(saved))
  }

  return { form, showErrors: (error: unknown) => showServerErrors(form, t, error), markSaved }
}

function toDetails({ name, slug, description, category, brand, seoTitle, seoDescription }: Product): ProductDetails {
  return {
    name,
    slug,
    description: description ?? '',
    categoryId: category?.id ?? null,
    brandId: brand?.id ?? null,
    seoTitle: seoTitle ?? '',
    seoDescription: seoDescription ?? '',
  }
}
