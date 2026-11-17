import AuthFrame from '@/app/(auth)/_components/AuthFrame'
import { Toaster } from '@/app/_components/ui/sonner'
import type { ReactNode } from 'react'

// The sign-in pages share the calm auth frame (spec M2-01 AC-1), outside the public site frame.
const AuthLayout = ({ children }: { children: ReactNode }) => (
  <>
    <AuthFrame>{children}</AuthFrame>
    <Toaster />
  </>
)

export default AuthLayout
