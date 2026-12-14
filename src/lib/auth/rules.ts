import { z } from 'zod'

// Kept out of `@/lib/auth`, which the site header loads on every page: only the forms bring zod (spec M7-12 AC-1).

/** Field rules shared by the auth forms; texts from the approved mockups (spec M2-01 Error behavior). */
export const emailRule = (message = 'Enter a valid email, for example name@example.com') =>
  z.string().trim().pipe(z.email(message))
export const newPasswordRule = (message = 'Use at least 8 characters') =>
  z.string().min(8, message).max(128, 'Use at most 128 characters')
export const nameRule = z.string().trim().min(1, 'Enter your name').max(100, 'Use at most 100 characters')
