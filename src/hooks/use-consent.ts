'use client'

import { useSyncExternalStore } from 'react'

import { type ConsentChoice, consentCookie, consentState, type ConsentState, endVisitCookie } from '@/lib/visits'

/**
 * The privacy choice the banner, the footer's "Privacy choices" button and the visit reporter share (spec M7-10). The
 * choice lives in a cookie; this store only tells the three when it changes, and whether the banner was reopened.
 */
export type ConsentView = {
  state: ConsentState
  /** The banner shows: a first visit from the region list, or opened from "Privacy choices". */
  open: boolean
  /** Opened from "Privacy choices": it has a close button and gives focus back to it. */
  reopened: boolean
}

/** The server knows no cookies of a cached page, so it draws no banner; the browser decides after loading. */
const SERVER_VIEW: ConsentView = { state: 'none', open: false, reopened: false }

const listeners = new Set<() => void>()
let reopened = false
let view: ConsentView = SERVER_VIEW

/** The current view, the same object until something changed, as `useSyncExternalStore` needs. */
function readView(): ConsentView {
  const state = consentState(document.cookie)
  const open = reopened || state === 'ask'
  if (view.state !== state || view.open !== open || view.reopened !== reopened) view = { state, open, reopened }
  return view
}

const notify = () => listeners.forEach((listener) => listener())
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Keeps the choice 12 months (Q2 A); No thanks also ends the current visit (AC-7). Closes the banner. */
export function chooseConsent(choice: ConsentChoice) {
  const secure = window.location.protocol === 'https:'
  document.cookie = consentCookie(choice, secure)
  if (choice === 'no') document.cookie = endVisitCookie()
  reopened = false
  notify()
}

/** "Privacy choices" (AC-6): the banner opens with the current choice marked. */
export function openConsent() {
  reopened = true
  notify()
}

/** Closes a reopened banner without changing the choice. */
export function closeConsent() {
  reopened = false
  notify()
}

export const useConsent = () => useSyncExternalStore(subscribe, readView, () => SERVER_VIEW)
