import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { errorMessage, fieldErrorMessage } from '@/i18n/errors'
import { ApiError } from '@/lib/api-client'
import type { Product, ProductDetails } from '../types/product'

const EMPTY: ProductDetails = { name: '', slug: '', description: '', seoTitle: '', seoDescription: '' }

/** The name, slug, description and SEO form, used to create a product and to edit one. */
export function useProductForm(product?: Product) {
  const { t } = useTranslation()
  const form = useForm<ProductDetails>({ defaultValues: product ? toDetails(product) : EMPTY })

  /** Errors that belong to no field are left to the alert above the form. */
  function showServerErrors(error: unknown) {
    if (!(error instanceof ApiError)) return
    if (error.code === 'SLUG_ALREADY_EXISTS') {
      form.setError('slug', { message: errorMessage(t, error) }, { shouldFocus: true })
    }
    for (const fieldError of error.fieldErrors) {
      if (fieldError.field in EMPTY) {
        form.setError(fieldError.field as keyof ProductDetails, { message: fieldErrorMessage(t, fieldError) })
      }
    }
  }

  /** Makes the saved product the new starting point, so the form counts as unchanged. */
  function markSaved(saved: Product) {
    form.reset(toDetails(saved))
  }

  return { form, showServerErrors, markSaved }
}

function toDetails({ name, slug, description, seoTitle, seoDescription }: Product): ProductDetails {
  return {
    name,
    slug,
    description: description ?? '',
    seoTitle: seoTitle ?? '',
    seoDescription: seoDescription ?? '',
  }
}
