'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/components/providers/ThemeProvider'
import { Button } from '../ui/button'

export default function ThemeToggle({ admin }: { admin?: boolean }) {
  const { theme, toggle } = useTheme()
  return (
    <Button
      mode={admin ? 'normal' : 'animated'}
      type="button"
      size="icon"
      variant={admin ? 'ghost' : 'outline'}
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
      className="border-none place-items-center rounded-full"
    >
      <Sun className="hidden size-4.5 dark:block" />
      <Moon className="size-4.5 dark:hidden" />
    </Button>
  )
}
