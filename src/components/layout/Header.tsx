import { Link } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/common/ThemeToggle'
import { useAuthStore } from '@/stores/authStore'
import { Badge } from '@/components/ui/badge'

interface HeaderProps {
  onToggleSidebar?: () => void
  isSidebarOpen?: boolean
}

export function Header({ onToggleSidebar, isSidebarOpen = false }: HeaderProps) {
  const { user } = useAuthStore()
  const userName = user?.name || user?.fullName || 'User'

  return (
    <header className="flex h-14 items-center justify-between border-b bg-background/95 px-4 backdrop-blur-md sticky top-0 z-30">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
          aria-expanded={isSidebarOpen}
          aria-controls="mobile-navigation"
        >
          <Menu className="h-4 w-4" />
          <span className="sr-only">Toggle Sidebar</span>
        </Button>
      </div>

      <div className="flex items-center gap-3">
        {user?.role === 'ADMIN' && (
          <Badge variant="secondary" className="text-[10px] tracking-wide font-semibold uppercase">
            Admin
          </Badge>
        )}

        <Link
          to="/settings"
          className="flex items-center gap-2 rounded-full py-1 px-2 hover:bg-muted/50 transition-colors text-xs text-muted-foreground hover:text-foreground"
          title="Account Settings"
          aria-label="Account Settings"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-[10px]">
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="hidden sm:inline font-medium max-w-[120px] truncate">
            {userName}
          </span>
        </Link>

        <ThemeToggle />
      </div>
    </header>
  )
}
