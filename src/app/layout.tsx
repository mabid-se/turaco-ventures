import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import './globals.css'
import { Geist } from 'next/font/google'
import { TRPCReactProvider } from '@/trpc/react'
import { cn } from '@/lib/utils'

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: 'Turaco Ventures',
  description: 'Domestic tourism in Pakistan.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn('font-sans', geist.variable)}>
      <body>
        <TRPCReactProvider>{children}</TRPCReactProvider>
      </body>
    </html>
  )
}
