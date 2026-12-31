import type { OptionGroup, Variant } from '../types/product'

export type Combination = {
  optionIds: number[]
  names: string[]
}

/** Every way to choose one option from each group. Without groups there is one empty combination. */
export function allCombinations(groups: OptionGroup[]): Combination[] {
  return groups.reduce<Combination[]>(
    (combinations, group) =>
      combinations.flatMap(({ optionIds, names }) =>
        group.options.map((option) => ({
          optionIds: [...optionIds, option.id],
          names: [...names, option.name],
        })),
      ),
    [{ optionIds: [], names: [] }],
  )
}

export function missingCombinations(groups: OptionGroup[], variants: Variant[]): Combination[] {
  const sold = new Set(variants.map((variant) => combinationKey(variant.optionIds)))
  return allCombinations(groups).filter((combination) => !sold.has(combinationKey(combination.optionIds)))
}

export function combinationKey(optionIds: number[]): string {
  return optionIds.toSorted((a, b) => a - b).join('-')
}

/** For example "Red / S". Empty for a product without options. */
export function variantName(groups: OptionGroup[], variant: Variant): string {
  return groups
    .flatMap((group) => group.options.filter((option) => variant.optionIds.includes(option.id)))
    .map((option) => option.name)
    .join(' / ')
}
