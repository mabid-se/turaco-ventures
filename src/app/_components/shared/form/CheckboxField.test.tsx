import CheckboxField from '@/app/_components/shared/form/CheckboxField'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'

describe('CheckboxField (spec M2-01 AC-2, AC-10)', () => {
  it('is a labelled checkbox that works with register()', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    const Form = () => {
      const { register, handleSubmit } = useForm({ defaultValues: { rememberMe: true } })
      return (
        <form onSubmit={handleSubmit((values) => onSubmit(values))}>
          <CheckboxField label="Keep me signed in" {...register('rememberMe')} />
          <button type="submit">Send</button>
        </form>
      )
    }
    render(<Form />)

    const box = screen.getByRole('checkbox', { name: 'Keep me signed in' })
    expect(box).toBeChecked()
    await user.click(box)
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(onSubmit).toHaveBeenCalledWith({ rememberMe: false })
  })
})
