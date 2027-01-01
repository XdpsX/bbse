import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FormProvider, useForm } from 'react-hook-form'
import { expect, test, vi } from 'vitest'
import { NameSlugFields } from './name-slug-fields'

const RESET = 'Generate the slug from the name again'

function renderFields({ isNew, name = '', slug = '' }: { isNew: boolean; name?: string; slug?: string }) {
  const onSubmit = vi.fn()
  function Form() {
    const form = useForm({ defaultValues: { name, slug } })
    return (
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit((values) => onSubmit(values))}>
          <NameSlugFields isNew={isNew} />
          <button type="submit">Send</button>
        </form>
      </FormProvider>
    )
  }
  render(<Form />)
  return { onSubmit, user: userEvent.setup(), nameInput: screen.getByLabelText('Name'), slugInput: screen.getByLabelText('Slug') }
}

test('makes the slug once typing stops', async () => {
  const { user, nameInput, slugInput } = renderFields({ isNew: true })
  await user.type(nameInput, 'Red shirt')
  expect(slugInput).toHaveValue('')
  await waitFor(() => expect(slugInput).toHaveValue('red-shirt'))
})

test.each(['Enter', 'the button'])('sends the new slug without waiting when using %s', async (way) => {
  const { user, nameInput, onSubmit } = renderFields({ isNew: true })
  await user.type(nameInput, 'Red shirt')
  await (way === 'Enter' ? user.keyboard('{Enter}') : user.click(screen.getByText('Send')))
  await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: 'Red shirt', slug: 'red-shirt' }))
})

test('keeps a typed slug until it is reset', async () => {
  const { user, nameInput, slugInput } = renderFields({ isNew: true })
  await user.type(nameInput, 'Shirt')
  await user.click(screen.getByRole('button', { name: 'Edit slug' }))
  await user.clear(slugInput)
  await user.type(slugInput, 'my-slug')
  await user.type(nameInput, ' two')
  await user.tab()
  expect(slugInput).toHaveValue('my-slug')

  await user.click(screen.getByRole('button', { name: RESET }))
  expect(slugInput).toHaveValue('shirt-two')
  await user.type(nameInput, ' x')
  await user.tab()
  expect(slugInput).toHaveValue('shirt-two-x')
})

test('an existing slug changes only when reset', async () => {
  const { user, nameInput, slugInput } = renderFields({ isNew: false, name: 'Shirt', slug: 'old' })
  await user.type(nameInput, ' two')
  await user.tab()
  expect(slugInput).toHaveValue('old')

  await user.click(screen.getByRole('button', { name: RESET }))
  expect(slugInput).toHaveValue('shirt-two')
  await user.type(nameInput, ' x')
  await user.tab()
  expect(slugInput).toHaveValue('shirt-two')
})
