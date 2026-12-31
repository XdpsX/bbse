import { expect, test } from 'vitest'
import { slugify } from './slugify'

test.each([
  ['Red T-Shirt', 'red-t-shirt'],
  ['  Mug & Plate!  ', 'mug-plate'],
  ['Caf\u00e9 100%', 'cafe-100'],
  ['\u0110\u1ecf', 'do'],
  ['!!!', ''],
])('%s becomes %s', (name, slug) => {
  expect(slugify(name)).toBe(slug)
})
