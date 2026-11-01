'use client'

import { Button } from '@/app/_components/ui/button'
import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

const noSubscription = () => () => {}

/**
 * Dark mode switch (spec M0-04 AC-5). The theme is unknown on the server, so the first render reports light and
 * the real value follows after hydration, without a hydration mismatch on aria-pressed.
 */
const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme()
  const isHydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  )
  const isDark = isHydrated && resolvedTheme === 'dark'

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-pressed={isDark}
      aria-label="Dark mode"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      <Moon className="dark:hidden" aria-hidden="true" />
      <Sun className="hidden dark:block" aria-hidden="true" />
    </Button>
  )
}

export default ThemeToggle
