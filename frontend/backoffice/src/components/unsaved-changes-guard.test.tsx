import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Link, Outlet, RouterProvider, useNavigate } from 'react-router'
import { expect, test } from 'vitest'
import { LEAVE_WITHOUT_ASKING, useUnsavedChanges } from '@/hooks/use-unsaved-changes'
import { UnsavedChangesGuard } from './unsaved-changes-guard'

function Form({ hasChanges }: { hasChanges: boolean }) {
  const navigate = useNavigate()
  useUnsavedChanges(hasChanges)
  return (
    <>
      <Link to="/other">Other</Link>
      <button onClick={() => navigate('/other', { state: LEAVE_WITHOUT_ASKING })}>Save</button>
    </>
  )
}

function renderForm(hasChanges = true) {
  const layout = (
    <>
      <Outlet />
      <UnsavedChangesGuard />
    </>
  )
  const children = [
    { path: '/', element: <Form hasChanges={hasChanges} /> },
    { path: '/other', element: <p>Other page</p> },
  ]
  render(<RouterProvider router={createMemoryRouter([{ element: layout, children }])} />)
  return userEvent.setup()
}

test('asks before leaving with unsaved changes', async () => {
  const user = renderForm()
  await user.click(screen.getByText('Other'))
  await user.click(await screen.findByRole('button', { name: 'Stay' }))
  expect(screen.queryByText('Other page')).not.toBeInTheDocument()

  await user.click(await screen.findByText('Other'))
  await user.click(await screen.findByRole('button', { name: 'Leave' }))
  expect(await screen.findByText('Other page')).toBeInTheDocument()
})

test('does not ask after saving', async () => {
  const user = renderForm()
  await user.click(screen.getByText('Save'))
  expect(await screen.findByText('Other page')).toBeInTheDocument()
})

test('does not ask when nothing changed', async () => {
  const user = renderForm(false)
  await user.click(screen.getByText('Other'))
  expect(await screen.findByText('Other page')).toBeInTheDocument()
})
