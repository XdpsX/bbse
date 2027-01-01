import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import type { Product } from '../types/product'
import { allCombinations } from '../utils/combinations'
import { VariantForm } from './variant-form'

const shirt: Product = {
  id: 7,
  version: 0,
  name: 'T-shirt',
  slug: 't-shirt',
  description: null,
  status: 'DRAFT',
  category: null,
  brand: null,
  seoTitle: null,
  seoDescription: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  optionGroups: [{ id: 1, name: 'Size', options: [{ id: 3, name: 'S' }, { id: 4, name: 'M' }] }],
  variants: [],
}

function renderForm(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response)
  vi.stubGlobal('fetch', fetchMock)
  const onSaved = vi.fn()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <VariantForm product={shirt} combinations={allCombinations(shirt.optionGroups)} onSaved={onSaved} />
    </QueryClientProvider>,
  )
  return { fetchMock, onSaved }
}

afterEach(() => vi.unstubAllGlobals())

test('sends only the chosen variants', async () => {
  const user = userEvent.setup()
  const { fetchMock, onSaved } = renderForm(Response.json([], { status: 201 }))

  await user.click(screen.getByRole('checkbox', { name: 'Include S' }))
  await user.type(screen.getByLabelText('Price (VND): M'), '150000')
  expect(screen.getByLabelText('Price (VND): M')).toHaveValue('150.000')
  await user.click(screen.getByRole('button', { name: 'Save 1 variant' }))

  await vi.waitFor(() => expect(onSaved).toHaveBeenCalled())
  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('/api/backoffice/products/7/variants')
  expect(JSON.parse(init.body)).toEqual({ variants: [{ sku: 'T-SHIRT-M', priceVnd: 150000, optionIds: [4] }] })
})

test('does not send missing prices or repeated SKUs', async () => {
  const user = userEvent.setup()
  const { fetchMock } = renderForm(Response.json([], { status: 201 }))

  await user.clear(screen.getByLabelText('SKU: M'))
  await user.type(screen.getByLabelText('SKU: M'), 't-shirt-s')
  await user.click(screen.getByRole('button', { name: 'Save 2 variants' }))

  expect(await screen.findAllByText('Required')).toHaveLength(2)
  expect(screen.getAllByText('This SKU is repeated')).toHaveLength(2)
  expect(fetchMock).not.toHaveBeenCalled()
})

test('marks the row whose SKU is taken', async () => {
  const user = userEvent.setup()
  renderForm(
    Response.json({ status: 409, code: 'SKU_ALREADY_EXISTS', params: { skus: ['T-SHIRT-M'] } }, { status: 409 }),
  )

  await user.type(screen.getByLabelText('Price (VND): S'), '1')
  await user.type(screen.getByLabelText('Price (VND): M'), '1')
  await user.click(screen.getByRole('button', { name: 'Save 2 variants' }))

  expect(await screen.findByText('Already in use: T-SHIRT-M.')).toBeVisible()
  expect(screen.getByLabelText('SKU: M')).toBeInvalid()
  expect(screen.getByLabelText('SKU: S')).toBeValid()
})

test('the filter limits which rows are toggled together, but not what is saved', async () => {
  const user = userEvent.setup()
  const { fetchMock } = renderForm(Response.json([], { status: 201 }))

  await user.type(screen.getByRole('searchbox'), 'm')
  await user.click(screen.getByRole('checkbox', { name: 'Include all shown' }))
  expect(screen.getByText('1 of 2 selected')).toBeVisible()

  // S is hidden, still selected and has no price.
  await user.click(screen.getByRole('button', { name: 'Save 1 variant' }))
  expect(await screen.findByText('Required')).toBeVisible()
  expect(screen.getByLabelText('SKU: S')).toBeVisible()
  expect(fetchMock).not.toHaveBeenCalled()
})
