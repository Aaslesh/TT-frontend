import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  children?: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('TaskFlow ErrorBoundary caught an unhandled rendering error:', error, errorInfo)
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="flex min-h-[400px] w-full items-center justify-center p-6">
          <Card className="w-full max-w-lg border-destructive/30 shadow-md">
            <CardHeader className="space-y-1">
              <div className="flex items-center gap-2.5 text-destructive">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <CardTitle className="text-lg">Application View Error</CardTitle>
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                An unexpected interface error occurred while rendering this view.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {this.state.error?.message && (
                <div className="rounded-lg bg-muted/40 p-3 border font-mono text-xs text-destructive break-words">
                  {this.state.error.message}
                </div>
              )}
            </CardContent>
            <CardFooter className="flex gap-2.5 justify-end border-t pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  window.location.href = '/dashboard'
                }}
                className="gap-1.5"
              >
                <Home className="h-3.5 w-3.5" /> Dashboard
              </Button>
              <Button size="sm" onClick={this.handleReset} className="gap-1.5">
                <RefreshCw className="h-3.5 w-3.5" /> Try Again
              </Button>
            </CardFooter>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}

