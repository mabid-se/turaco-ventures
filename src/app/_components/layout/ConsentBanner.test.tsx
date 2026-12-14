import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'

import { closeConsent } from '@/hooks/use-consent'
import { axeViolations } from '@/test/axe'

import ConsentBanner from './ConsentBanner'
import PrivacyChoicesButton from './PrivacyChoicesButton'

const clearCookies = () => {
  for (const name of ['turaco_region', 'turaco_consent', 'turaco_visit'])
    document.cookie = `${name}=; Max-Age=0; Path=/`
}
const fromRegion = () => {
  document.cookie = 'turaco_region=1; Path=/'
}
const banner = () => screen.queryByRole('region', { name: 'Privacy choice' })
const consentCookie = () => document.cookie.match(/turaco_consent=(\w+)/)?.[1]

/** The banner with the footer's button, as on a public page. */
const renderPage = () =>
  render(
    <>
      <ConsentBanner />
      <footer>
        <PrivacyChoicesButton />
      </footer>
    </>,
  )

afterEach(() => {
  act(() => closeConsent())
  clearCookies()
})

describe('ConsentBanner (spec M7-10)', () => {
  it('asks a visitor from the region list on their first page (AC-1)', () => {
    fromRegion()
    renderPage()

    const region = within(banner()!)
    expect(region.getByRole('heading', { name: 'Privacy choice' })).toBeInTheDocument()
    expect(
      region.getByText(/We count visits ourselves to see how people find us\. May we count yours\?/),
    ).toBeInTheDocument()
    expect(region.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy')
    expect(region.getByRole('button', { name: 'Allow' })).toHaveAttribute('aria-pressed', 'false')
    expect(region.getByRole('button', { name: 'No thanks' })).toHaveAttribute('aria-pressed', 'false')
    expect(region.queryByRole('button', { name: 'Close privacy choice' })).toBeNull()
  })

  it('shows nothing to anyone else (AC-1)', () => {
    renderPage()

    expect(banner()).toBeNull()
  })

  it.each([
    ['Allow', 'yes'],
    ['No thanks', 'no'],
  ])('closes on %s and keeps the choice, so the next page does not ask (AC-3 to AC-5)', async (name, choice) => {
    fromRegion()
    const view = renderPage()

    await userEvent.click(screen.getByRole('button', { name }))

    expect(banner()).toBeNull()
    expect(consentCookie()).toBe(choice)
    view.unmount()
    renderPage()
    expect(banner()).toBeNull()
  })

  it('opens from Privacy choices with the current choice marked, and a new press replaces it (AC-6)', async () => {
    document.cookie = 'turaco_consent=yes; Path=/'
    renderPage()

    await userEvent.click(screen.getByRole('button', { name: 'Privacy choices' }))

    const region = within(banner()!)
    expect(region.getByText('Your choice: Allow. We count your visits.')).toBeInTheDocument()
    expect(region.getByRole('button', { name: 'Allow' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(region.getByRole('button', { name: 'No thanks' }))
    expect(consentCookie()).toBe('no')
    expect(banner()).toBeNull()
    expect(screen.getByRole('button', { name: 'Privacy choices' })).toHaveFocus()
  })

  it('opens for a visitor who never chose, and closes without changing anything (AC-6, Q1 B)', async () => {
    renderPage()

    await userEvent.click(screen.getByRole('button', { name: 'Privacy choices' }))
    expect(
      within(banner()!).getByText('No choice yet: we count visits from your country unless you say no.'),
    ).toBeInTheDocument()
    expect(within(banner()!).getByRole('heading', { name: 'Privacy choice' })).toHaveFocus()

    await userEvent.click(screen.getByRole('button', { name: 'Close privacy choice' }))
    expect(banner()).toBeNull()
    expect(consentCookie()).toBeUndefined()

    await userEvent.click(screen.getByRole('button', { name: 'Privacy choices' }))
    await userEvent.keyboard('{Escape}')
    expect(banner()).toBeNull()
    expect(screen.getByRole('button', { name: 'Privacy choices' })).toHaveFocus()
  })

  it('is a named region with two equal buttons that axe finds no problem with (AC-8)', async () => {
    fromRegion()
    renderPage()

    const [allow, decline] = within(banner()!).getAllByRole('button')
    expect(allow).toHaveAccessibleName('Allow')
    expect(decline).toHaveAccessibleName('No thanks')
    expect(allow.className).toBe(decline.className)
    expect(await axeViolations(banner()!)).toEqual([])
  })
})
