import { expect, test } from 'vitest'
import type { Category } from '../types/category'
import { findDrop, movePlace } from './arrange'
import { flattenTree, expandedNodes } from './category-tree'

const category = (id: number, name: string, parentId: number | null = null): Category => ({
  id,
  version: 0,
  parentId,
  visible: true,
  name,
  slug: name,
  seoTitle: null,
  seoDescription: null,
  updatedAt: '2026-01-01T00:00:00Z',
})

// a > (b > c), d
const categories = [category(1, 'a'), category(2, 'b', 1), category(3, 'c', 2), category(4, 'd')]

function drop(activeId: number, overId: number, depthChange: number, shown = flattenTree(categories)) {
  const target = findDrop(shown, activeId, overId, depthChange)
  const places = movePlace(categories, activeId, target)
  const arranged = places.map(({ id, parentId }) => ({ ...categories.find((c) => c.id === id)!, parentId }))
  return flattenTree(arranged).map(({ path }) => path.replaceAll(' ', ''))
}

test('moves a category to the top of the list', () => {
  expect(drop(4, 1, 0)).toEqual(['d', 'a', 'a/b', 'a/b/c'])
})

test('moving sideways changes the parent', () => {
  expect(drop(4, 4, 1)).toEqual(['a', 'a/b', 'a/b/c', 'a/d'])
  expect(drop(4, 4, 2)).toEqual(['a', 'a/b', 'a/b/c', 'a/b/d'])
})

test('cannot go deeper than below the row above', () => {
  expect(drop(4, 4, 9)).toEqual(['a', 'a/b', 'a/b/c', 'a/b/c/d'])
  expect(findDrop(flattenTree(categories), 4, 1, 9).depth).toBe(0)
})

test('cannot take the next row away from its parent', () => {
  expect(findDrop(flattenTree(categories), 4, 3, -5)).toEqual({ depth: 2, parentId: 2, beforeId: 3 })
})

test('takes everything below along', () => {
  const shown = flattenTree(categories).filter(({ category }) => category.id !== 3)
  expect(drop(2, 4, 0, shown)).toEqual(['a', 'd', 'd/b', 'd/b/c'])
})

test('goes last in a category whose content is hidden', () => {
  const shown = expandedNodes(flattenTree(categories), new Set())
  expect(drop(4, 4, 1, shown)).toEqual(['a', 'a/b', 'a/b/c', 'a/d'])
})
