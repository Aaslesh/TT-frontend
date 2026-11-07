import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  UserCog,
  LogOut,
  Sparkles,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/ui/button'

interface SidebarProps {
  collapsed?: boolean
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

export function Sidebar({ collapsed = false, mobileOpen = false, onCloseMobile }: SidebarProps) {
  const { user, logout } = useAuthStore()
  const isAdmin = user?.role === 'ADMIN'

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Projects', path: '/projects', icon: FolderKanban },
    { label: 'Tasks', path: '/tasks', icon: CheckSquare },
    ...(isAdmin ? [{ label: 'Users', path: '/admin/users', icon: Users }] : []),
    { label: 'Profile', path: '/settings', icon: UserCog },
  ]

  const renderNavContent = (isMobile = false) => (
    <>
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between border-b px-4 gap-2.5">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm shrink-0">
            <Sparkles className="h-4 w-4" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="flex flex-col">
              <span className="font-semibold text-sm tracking-tight">TaskFlow</span>
              <span className="text-[10px] text-muted-foreground uppercase font-medium tracking-wider">
                Workspace
              </span>
            </div>
          )}
        </div>

        {isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseMobile}
            className="h-8 w-8 text-muted-foreground hover:text-foreground md:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 p-2" aria-label={isMobile ? 'Mobile Navigation' : 'Main Navigation'}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => {
              if (isMobile) onCloseMobile?.()
            }}
            aria-label={item.label}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold shadow-xs'
                  : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                collapsed && !isMobile && 'justify-center px-2'
              )
            }
            title={collapsed && !isMobile ? item.label : undefined}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {(!collapsed || isMobile) && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Info & Logout Footer */}
      <div className="border-t p-3">
        {!collapsed || isMobile ? (
          <div className="flex items-center justify-between">
            <div className="flex flex-col overflow-hidden pr-2">
              <span className="truncate text-xs font-semibold text-foreground">
                {user?.name || user?.fullName || 'User'}
              </span>
              <span className="truncate text-[10px] text-muted-foreground">
                {user?.email}
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive shrink-0"
              onClick={logout}
              aria-label="Log out of account"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className="w-full text-muted-foreground hover:text-destructive"
            onClick={logout}
            aria-label="Log out of account"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        )}
      </div>
    </>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'relative hidden md:flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300 h-screen select-none shrink-0 z-20',
          collapsed ? 'w-16 min-w-16' : 'w-64 min-w-64'
        )}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            id="mobile-navigation"
            className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r bg-sidebar text-sidebar-foreground shadow-xl animate-in slide-in-from-left duration-200"
          >
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
