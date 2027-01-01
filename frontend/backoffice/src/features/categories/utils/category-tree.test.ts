import { expect, test } from 'vitest'
import type { Category } from '../types/category'
import { flattenTree, flattenTreeWithout } from './category-tree'

const category = (id: number, name: string, parentId: number | null = null): Category => ({
  id,
  version: 0,
  parentId,
  visible: true,
  name,
  slug: name.toLowerCase(),
  seoTitle: null,
  seoDescription: null,
  updatedAt: '2026-01-01T00:00:00Z',
})

const categories = [category(1, 'Books'), category(2, 'Fashion'), category(4, 'Polo', 3), category(3, 'Shirts', 2)]

test('puts categories below their parent', () => {
  expect(flattenTree(categories).map(({ path, depth }) => [path, depth])).toEqual([
    ['Books', 0],
    ['Fashion', 0],
    ['Fashion / Shirts', 1],
    ['Fashion / Shirts / Polo', 2],
  ])
})

test('leaves out a category together with everything below it', () => {
  expect(flattenTreeWithout(categories, 2).map(({ path }) => path)).toEqual(['Books'])
})

test('a hidden category hides everything below it', () => {
  const nodes = flattenTree(categories.map((one) => ({ ...one, visible: one.name !== 'Fashion' })))
  expect(nodes.map(({ category, visibility }) => [category.name, visibility])).toEqual([
    ['Books', 'visible'],
    ['Fashion', 'hidden'],
    ['Shirts', 'hiddenByParent'],
    ['Polo', 'hiddenByParent'],
  ])
})
