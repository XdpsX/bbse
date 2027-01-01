import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { VariantEditDialog } from './variant-edit-dialog'

const opened = { id: 3, version: 4, sku: 'MUG', priceVnd: 1000, optionIds: [] }
const latest = { ...opened, version: 5, priceVnd: 2000 }

afterEach(() => vi.unstubAllGlobals())

test('keeps what was typed after a conflict until the latest version is loaded', async () => {
  const sent: unknown[] = []
  vi.stubGlobal('fetch', async (_url: string, init?: RequestInit) => {
    if (init?.method !== 'PUT') return Response.json({ id: 7, variants: [latest] })
    const body = JSON.parse(String(init.body))
    sent.push(body)
    return body.version === latest.version
      ? Response.json({ ...latest, version: 6 })
      : Response.json({ code: 'EDIT_CONFLICT' }, { status: 409 })
  })
  const onClose = vi.fn()
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <VariantEditDialog productId={7} variant={opened} name="Mug" onClose={onClose} />
    </QueryClientProvider>,
  )
  const price = screen.getByLabelText('Price (VND)')

  await user.clear(price)
  await user.type(price, '3000')
  await user.click(screen.getByRole('button', { name: 'Save' }))
  await user.click(await screen.findByRole('button', { name: 'Load the latest' }))
  await vi.waitFor(() => expect(price).toHaveValue('2.000'))
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Save' }))
  await vi.waitFor(() => expect(onClose).toHaveBeenCalled())
  expect(sent).toEqual([
    { version: 4, sku: 'MUG', priceVnd: 3000 },
    { version: 5, sku: 'MUG', priceVnd: 2000 },
  ])
})
