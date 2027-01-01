import { expect, test } from 'vitest'
import { allCombinations, missingCombinations } from './combinations'

const colour = { id: 1, name: 'Colour', options: [{ id: 1, name: 'Red' }, { id: 2, name: 'Blue' }] }
const size = { id: 2, name: 'Size', options: [{ id: 3, name: 'S' }, { id: 4, name: 'M' }] }

test('combines every option of every group', () => {
  expect(allCombinations([colour, size]).map(({ names }) => names.join('/'))).toEqual([
    'Red/S',
    'Red/M',
    'Blue/S',
    'Blue/M',
  ])
})

test('a product without options has one combination', () => {
  expect(allCombinations([])).toEqual([{ optionIds: [], names: [] }])
})

test('leaves out combinations that are already sold, whatever the order of their options', () => {
  const variant = { id: 1, version: 0, sku: 'A', priceVnd: 1, optionIds: [3, 1] }
  expect(missingCombinations([colour, size], [variant])).toHaveLength(3)
  expect(missingCombinations([], [{ ...variant, optionIds: [] }])).toEqual([])
})
