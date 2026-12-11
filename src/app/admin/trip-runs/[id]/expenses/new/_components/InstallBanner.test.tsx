import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CatchInstallOffer, offerInstall, onIphone, openedFromHomeScreen } from '@/test/install-offer'

import InstallBanner from './InstallBanner'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const show = () =>
  render(
    <>
      <CatchInstallOffer />
      <InstallBanner />
    </>,
  )

const banner = () => screen.queryByRole('region', { name: 'Install the app' })

describe('InstallBanner (spec M6-07, mockup m6-03)', () => {
  it('shows nothing until the browser offers to install (AC-7)', () => {
    show()

    expect(banner()).not.toBeInTheDocument()
  })

  it('shows the title, the second line, Install and Not now once offered (AC-4)', () => {
    show()
    offerInstall()

    const region = within(banner()!)
    expect(region.getByText('Install Turaco on your phone')).toBeInTheDocument()
    expect(region.getByText('Open your trip runs from your home screen in one tap.')).toBeInTheDocument()
    expect(region.getByRole('button', { name: 'Install' })).toBeInTheDocument()
    expect(region.getByRole('button', { name: 'Not now' })).toBeInTheDocument()
  })

  it("opens the browser's install dialog and goes away (AC-5)", async () => {
    show()
    const { prompt } = offerInstall('dismissed')

    await userEvent.click(screen.getByRole('button', { name: 'Install' }))

    expect(prompt).toHaveBeenCalledOnce()
    expect(banner()).not.toBeInTheDocument()
  })

  it('goes away on Not now and stays away in this browser (AC-6)', async () => {
    const { unmount } = show()
    offerInstall()
    await userEvent.click(screen.getByRole('button', { name: 'Not now' }))
    expect(banner()).not.toBeInTheDocument()
    unmount()

    show()
    offerInstall()

    expect(banner()).not.toBeInTheDocument()
  })

  it('stays hidden when the app was opened from the home screen (AC-7)', () => {
    openedFromHomeScreen()
    show()
    offerInstall()

    expect(banner()).not.toBeInTheDocument()
  })

  it('gives the Share steps on an iPhone, without Install (AC-8)', async () => {
    onIphone()
    show()

    const region = within(banner()!)
    expect(region.getByText('Install Turaco on your phone')).toBeInTheDocument()
    expect(region.getByText('Tap Share, then Add to Home Screen')).toBeInTheDocument()
    expect(region.queryByRole('button', { name: 'Install' })).not.toBeInTheDocument()

    await userEvent.click(region.getByRole('button', { name: 'Not now' }))
    expect(banner()).not.toBeInTheDocument()
  })
})
