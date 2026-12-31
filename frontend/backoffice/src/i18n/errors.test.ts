import { expect, test } from 'vitest'
import { ApiError } from '@/lib/api-client'
import i18n from '.'
import { errorMessage, fieldErrorMessage } from './errors'

const message = (code: string, params = {}) => errorMessage(i18n.t, new ApiError(409, code, params))

test('uses the params when there are some', () => {
  expect(message('SKU_ALREADY_EXISTS', { skus: ['A', 'B'] })).toBe('Already in use: A, B.')
})

test('still reads well without params', () => {
  expect(message('SKU_ALREADY_EXISTS')).toBe('A SKU is already in use.')
})

test('falls back to the plain sentence when a code has no sentence with params', () => {
  expect(message('PRODUCT_NOT_FOUND', { id: 1 })).toBe('This product does not exist.')
})

test('shows the code when it has no translation', () => {
  expect(message('BRAND_NEW')).toContain('BRAND_NEW')
})

test('translates field errors', () => {
  expect(fieldErrorMessage(i18n.t, { field: 'name', code: 'SIZE', params: { min: 0, max: 255 } })).toBe(
    'At most 255 characters',
  )
})
