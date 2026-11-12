import TurnstileWidget from '@/app/(public)/_components/TurnstileWidget'
import { useTurnstile, type TurnstileMode } from '@/hooks/use-turnstile'
import { stubTurnstile } from '@/test/turnstile'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

const SITE_KEY = '1x00000000000000000000AA'

// The widget with its hook, as a form uses it; the token the form would receive is shown in an output element.
const Harness = ({ mode = 'widget', error }: { mode?: TurnstileMode; error?: string }) => {
  const [token, setToken] = useState<string | null>(null)
  const turnstile = useTurnstile({ siteKey: SITE_KEY, mode, onToken: setToken })
  return (
    <>
      <TurnstileWidget turnstile={turnstile} error={error} />
      <output>{token ?? 'no token'}</output>
      <button type="button" onClick={turnstile.reset}>
        Reset
      </button>
      {/* next/script calls onError when the script cannot load; jsdom loads no scripts, so the test calls it. */}
      <button type="button" onClick={turnstile.onScriptError}>
        Script failed
      </button>
    </>
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('TurnstileWidget (spec M1-02 AC-9, Decision 2)', () => {
  it('loads the script once and renders with the site key', () => {
    const turnstile = stubTurnstile()
    render(<Harness />)

    expect(turnstile.api.render).toHaveBeenCalledTimes(1)
    expect(turnstile.siteKey()).toBe(SITE_KEY)
    expect(screen.getByRole('group', { name: 'Security check' })).toBeInTheDocument()
  })

  it('hands the token to the form and resets it', async () => {
    const turnstile = stubTurnstile()
    render(<Harness />)

    turnstile.solve('token-a')
    expect(screen.getByRole('status')).toHaveTextContent('token-a')

    await userEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(turnstile.api.reset).toHaveBeenCalledWith('widget-1')
  })

  it('clears the token and asks again when it expires', () => {
    const turnstile = stubTurnstile()
    render(<Harness />)

    turnstile.solve('token-a')
    turnstile.expire()

    expect(screen.getByRole('status')).toHaveTextContent('no token')
    expect(screen.getByText('The security check expired. Please complete it again.')).toBeInTheDocument()
  })

  it('says when the check failed', () => {
    const turnstile = stubTurnstile()
    render(<Harness />)

    turnstile.fail()

    expect(screen.getByText('The security check failed. Please try again.')).toBeInTheDocument()
  })

  it('shows the form error under the widget', () => {
    stubTurnstile()
    render(<Harness error="Complete the security check" />)

    expect(screen.getByText('Complete the security check')).toBeInTheDocument()
  })

  it('removes the widget when the form goes away', () => {
    const turnstile = stubTurnstile()
    const { unmount } = render(<Harness />)

    act(() => unmount())

    expect(turnstile.api.remove).toHaveBeenCalledWith('widget-1')
  })

  it('shows the load error when the script cannot load', async () => {
    render(<Harness />)

    await userEvent.click(screen.getByRole('button', { name: 'Script failed' }))

    expect(
      screen.getByText('The security check did not load. Reload the page, or send your message on WhatsApp.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/923053554532')
  })

  it('shows the skipped note without a site key outside production', () => {
    render(<Harness mode="skipped" />)

    expect(screen.getByText('Security check skipped (no site key)')).toBeInTheDocument()
  })
})
