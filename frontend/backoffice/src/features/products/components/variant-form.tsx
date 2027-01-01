import { SaveIcon } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ErrorAlert } from '@/components/error-alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { fieldErrorMessage } from '@/i18n/errors'
import { ApiError } from '@/lib/api-client'
import { requiredMark } from '@/lib/required-mark'
import { useAddVariants } from '../hooks/use-products'
import type { Product } from '../types/product'
import type { Combination } from '../utils/combinations'
import { normalizeSku, suggestSku } from '../utils/sku'
import { PriceInput } from './price-input'

/** With more rows than this, choosing the few that are sold is less work than removing the rest. */
const MAX_INCLUDED_BY_DEFAULT = 20

type Row = { included: boolean; sku: string; price: string }
type FormValues = { rows: Row[] }

type Props = {
  product: Product
  combinations: Combination[]
  onSaved?: () => void
  onBack?: () => void
}

/** One row per combination, where the admin fills in SKU and price and leaves out what is not sold. */
export function VariantForm({ product, combinations, onSaved, onBack }: Props) {
  const { t } = useTranslation()
  const addVariants = useAddVariants(product.id)
  const [filter, setFilter] = useState('')
  const { control, register, handleSubmit, setError, setValue, getValues, formState } = useForm<FormValues>({
    defaultValues: {
      rows: combinations.map(({ names }) => ({
        included: combinations.length <= MAX_INCLUDED_BY_DEFAULT,
        sku: suggestSku(product.slug, names),
        price: '',
      })),
    },
  })
  useUnsavedChanges(formState.isDirty)
  const rows = useWatch({ control, name: 'rows' })
  const includedCount = rows.filter((row) => row.included).length
  const isSingle = product.optionGroups.length === 0
  const visible = combinations.map(({ names }) => matches(names, filter))
  const visibleRows = rows.filter((_, index) => visible[index])
  const isEveryVisibleIncluded = visibleRows.length > 0 && visibleRows.every((row) => row.included)
  const isSomeVisibleIncluded = visibleRows.some((row) => row.included)

  function includeVisible(included: boolean) {
    setValue(
      'rows',
      getValues('rows').map((row, index) => (visible[index] ? { ...row, included } : row)),
      { shouldDirty: true },
    )
  }

  function showAllRows() {
    setFilter('')
  }

  function validateSku(value: string, index: number) {
    if (!getValues(`rows.${index}.included`)) return true
    if (value.trim() === '') return t('validation.NOT_BLANK')
    const isRepeated = getValues('rows').some(
      (row, other) => other !== index && row.included && normalizeSku(row.sku) === normalizeSku(value),
    )
    return !isRepeated || t('validation.duplicateSku')
  }

  async function submit({ rows }: FormValues) {
    const included = rows.map((row, index) => ({ ...row, index })).filter((row) => row.included)
    try {
      await addVariants.mutateAsync(
        included.map(({ sku, price, index }) => ({
          sku,
          priceVnd: Number(price),
          optionIds: combinations[index].optionIds,
        })),
      )
      toast.success(t('variants.saved'))
      onSaved?.()
    } catch (error) {
      showOnRows(error, included)
    }
  }

  function showOnRows(error: unknown, included: { sku: string; index: number }[]) {
    showAllRows()
    if (!(error instanceof ApiError)) return
    if (error.code === 'SKU_ALREADY_EXISTS' && Array.isArray(error.params.skus)) {
      const taken = error.params.skus
      for (const row of included.filter(({ sku }) => taken.includes(normalizeSku(sku)))) {
        setError(`rows.${row.index}.sku`, { message: t('validation.takenSku') })
      }
    }
    for (const fieldError of error.fieldErrors) {
      const match = /^variants\[(\d+)]\.(sku|priceVnd)$/.exec(fieldError.field)
      if (match) {
        const column = match[2] === 'sku' ? 'sku' : 'price'
        setError(`rows.${included[Number(match[1])].index}.${column}`, { message: fieldErrorMessage(t, fieldError) })
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(submit, showAllRows)} className="grid gap-4" noValidate>
      {addVariants.error && <ErrorAlert error={addVariants.error} />}
      {combinations.length > 1 && (
        <div className="flex flex-wrap items-center gap-3">
          <Input
            type="search"
            className="max-w-xs"
            aria-label={t('variants.filter')}
            placeholder={t('variants.filter')}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
          />
          <span className="text-sm text-muted-foreground">
            {t('variants.selected', { selected: includedCount, total: combinations.length })}
          </span>
        </div>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            {!isSingle && (
              <>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label={t('variants.includeAll')}
                    checked={isEveryVisibleIncluded}
                    indeterminate={isSomeVisibleIncluded && !isEveryVisibleIncluded}
                    onCheckedChange={() => includeVisible(!isEveryVisibleIncluded)}
                  />
                </TableHead>
                <TableHead>{t('variants.variant')}</TableHead>
              </>
            )}
            <TableHead className={requiredMark}>{t('variants.sku')}</TableHead>
            <TableHead className={requiredMark}>{t('variants.price')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {combinations.map(({ names }, index) => {
            const label = isSingle ? t('variants.default') : names.join(' / ')
            const isIncluded = rows[index].included
            const errors = formState.errors.rows?.[index]
            return (
              // Hidden rather than removed, so filtered rows are still checked before saving.
              <TableRow key={label} hidden={!visible[index]}>
                {!isSingle && (
                  <>
                    <TableCell className="align-top">
                      <div className="flex h-8 items-center">
                        <Controller
                          control={control}
                          name={`rows.${index}.included`}
                          render={({ field }) => (
                            <Checkbox
                              aria-label={t('variants.include', { name: label })}
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          )}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="align-top font-medium whitespace-normal">
                      <div className="flex min-h-8 items-center">{label}</div>
                    </TableCell>
                  </>
                )}
                <TableCell className="align-top whitespace-normal">
                  <Input
                    className="min-w-36"
                    aria-label={`${t('variants.sku')}: ${label}`}
                    aria-required
                    aria-invalid={Boolean(errors?.sku)}
                    readOnly={!isIncluded}
                    maxLength={100}
                    {...register(`rows.${index}.sku`, { validate: (value) => validateSku(value, index) })}
                  />
                  {isIncluded && <FieldError>{errors?.sku?.message}</FieldError>}
                </TableCell>
                <TableCell className="align-top whitespace-normal">
                  <Controller
                    control={control}
                    name={`rows.${index}.price`}
                    rules={{
                      validate: (value) =>
                        !getValues(`rows.${index}.included`) || value !== '' || t('validation.NOT_BLANK'),
                    }}
                    render={({ field }) => (
                      <PriceInput
                        ref={field.ref}
                        className="min-w-28"
                        aria-label={`${t('variants.price')}: ${label}`}
                        aria-required
                        aria-invalid={Boolean(errors?.price)}
                        readOnly={!isIncluded}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  {isIncluded && <FieldError>{errors?.price?.message}</FieldError>}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      <div className="flex items-center justify-between gap-2">
        {onBack ? (
          <Button type="button" variant="ghost" onClick={onBack}>
            {t('app.back')}
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={includedCount === 0 || addVariants.isPending}>
          <SaveIcon />
          {includedCount === 0 ? t('variants.noneSelected') : t('variants.save', { count: includedCount })}
        </Button>
      </div>
    </form>
  )
}

/** "red m" and "Red / M" both find "Red / M". */
function matches(names: string[], filter: string): boolean {
  const words = (text: string) => text.toLowerCase().split(/[\s/]+/).filter(Boolean).join(' ')
  return words(names.join(' ')).includes(words(filter))
}
