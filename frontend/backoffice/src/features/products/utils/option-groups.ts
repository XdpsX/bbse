import type { Product } from '../types/product'

export const MAX_OPTION_GROUPS = 3

/** The API refuses new groups once there are variants, because each variant needs an option from every group. */
export function canAddOptionGroup({ optionGroups, variants }: Product): boolean {
  return variants.length === 0 && optionGroups.length < MAX_OPTION_GROUPS
}
