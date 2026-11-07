import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, useRouteError, isRouteErrorResponse } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ProtectedRoute, AdminRoute, PublicRoute } from './guards'
import { Loader2, AlertTriangle, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

// Loading Spinner Fallback for Lazy Chunk Loading
function PageFallback() {
  return (
    <div className="flex h-72 w-full items-center justify-center">
      <div className="flex flex-col items-center gap-2 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <span className="text-xs">Loading view...</span>
      </div>
    </div>
  )
}

// Router Error Element Fallback (WCAG compliant error handling)
function RouteErrorFallback() {
  const error = useRouteError()
  let errorMessage = 'An unexpected routing error occurred.'

  if (isRouteErrorResponse(error)) {
    errorMessage = `${error.status} ${error.statusText}`
  } else if (error instanceof Error) {
    errorMessage = error.message
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-muted/20">
      <Card className="w-full max-w-md border-border/80 shadow-md">
        <CardHeader>
          <div className="flex items-center gap-2.5 text-destructive">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/10">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">Page Navigation Error</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
            We couldn't load the requested page. The resource might have been moved or your session expired.
          </p>
          <div className="rounded-lg bg-muted/50 p-2.5 font-mono text-xs text-foreground/80 break-words border">
            {errorMessage}
          </div>
        </CardContent>
        <CardFooter className="flex justify-end gap-2 border-t pt-4">
          <Button
            size="sm"
            onClick={() => {
              window.location.href = '/dashboard'
            }}
            className="gap-1.5"
          >
            <Home className="h-3.5 w-3.5" /> Return to Dashboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

// Lazy-Loaded Page Components for Code Splitting
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })))
const ProfilePage = lazy(() => import('@/features/users/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })))
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const ProjectsPage = lazy(() => import('@/features/projects/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })))
const ProjectDetailsPage = lazy(() => import('@/features/projects/pages/ProjectDetailsPage').then((m) => ({ default: m.ProjectDetailsPage })))
const TasksPage = lazy(() => import('@/features/tasks/pages/TasksPage').then((m) => ({ default: m.TasksPage })))
const AdminUsersPage = lazy(() => import('@/features/users/pages/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })))

export const router = createBrowserRouter([
  {
    path: '/login',
    errorElement: <RouteErrorFallback />,
    element: (
      <PublicRoute>
        <Suspense fallback={<PageFallback />}>
          <LoginPage />
        </Suspense>
      </PublicRoute>
    ),
  },
  {
    path: '/register',
    errorElement: <RouteErrorFallback />,
    element: (
      <PublicRoute>
        <Suspense fallback={<PageFallback />}>
          <RegisterPage />
        </Suspense>
      </PublicRoute>
    ),
  },
  {
    path: '/',
    errorElement: <RouteErrorFallback />,
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: (
          <Suspense fallback={<PageFallback />}>
            <DashboardPage />
          </Suspense>
        ),
      },
      {
        path: 'projects',
        element: (
          <Suspense fallback={<PageFallback />}>
            <ProjectsPage />
          </Suspense>
        ),
      },
      {
        path: 'projects/:projectId',
        element: (
          <Suspense fallback={<PageFallback />}>
            <ProjectDetailsPage />
          </Suspense>
        ),
      },
      {
        path: 'tasks',
        element: (
          <Suspense fallback={<PageFallback />}>
            <TasksPage />
          </Suspense>
        ),
      },
      {
        path: 'admin/users',
        element: (
          <AdminRoute>
            <Suspense fallback={<PageFallback />}>
              <AdminUsersPage />
            </Suspense>
          </AdminRoute>
        ),
      },
      {
        path: 'settings',
        element: (
          <Suspense fallback={<PageFallback />}>
            <ProfilePage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
])
