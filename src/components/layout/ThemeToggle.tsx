/**
 * Theme toggle.
 * A single icon button keeps the top bar calm; Settings exposes the same choice
 * with explicit labels for anyone who prefers text.
 */
import { Moon, Sun } from 'lucide-react'
import { useClubDesk } from '../../store/clubDeskContext'
import { Button } from '../ui/Button'

export function ThemeToggle() {
  const { state, setTheme } = useClubDesk()
  const isDark = state.theme === 'dark'
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="text-muted hover:text-ink"
    >
      {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </Button>
  )
}
