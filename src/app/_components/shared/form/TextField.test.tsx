import TextField from '@/app/_components/shared/form/TextField'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { axeViolations } from '@/test/axe'

describe('TextField', () => {
  it('links label, description and error and sets aria-invalid', () => {
    render(
      <TextField
        label="Phone"
        description="Pakistani or international number."
        error="Enter a phone number."
        required
      />,
    )

    const input = screen.getByRole('textbox', { name: 'Phone' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-required', 'true')
    expect(input).toHaveAccessibleDescription('Pakistani or international number. Enter a phone number.')
    expect(screen.getByText('Enter a phone number.')).toBeInTheDocument()
  })

  it('shows "(optional)" in a muted regular span and keeps the label name (spec M1-08 AC-2)', () => {
    render(<TextField label="Email (optional)" />)

    expect(screen.getByRole('textbox', { name: 'Email (optional)' })).toBeInTheDocument()
    expect(screen.getByText('(optional)')).toHaveClass('font-normal', 'text-muted-foreground')
  })

  it('has no error state without an error', () => {
    render(<TextField label="City" />)

    const input = screen.getByRole('textbox', { name: 'City' })
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input).not.toHaveAttribute('aria-describedby')
  })

  it('works with register() from react-hook-form', async () => {
    const onSubmit = vi.fn()
    const Form = () => {
      const { register, handleSubmit } = useForm<{ name: string }>({ defaultValues: { name: '' } })
      return (
        <form onSubmit={handleSubmit((values) => onSubmit(values))}>
          <TextField label="Name" {...register('name')} />
          <button type="submit">Send</button>
        </form>
      )
    }
    render(<Form />)

    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Ayesha Khan')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(onSubmit).toHaveBeenCalledWith({ name: 'Ayesha Khan' })
  })
})

describe('TextField accessibility (spec M7-01 AC-7, AC-8, AC-11)', () => {
  it('has no problems axe can find, with an error shown', async () => {
    const { container } = render(
      <TextField
        label="Phone"
        description="Pakistani or international number."
        error="Enter a phone number."
        required
      />,
    )

    expect(await axeViolations(container)).toEqual([])
  })
})
