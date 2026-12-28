import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'

interface Props {
  children: ReactNode
  fallbackTitle?: string
  scope?: 'root' | 'feature'
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null,
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[SoilSense ErrorBoundary:${this.props.scope ?? 'root'}]`, error, info)
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    const isRoot = (this.props.scope ?? 'root') === 'root'
    const isDev = import.meta.env.DEV

    return (
      <div
        role="alert"
        className={
          isRoot
            ? 'min-h-screen flex items-center justify-center p-6 bg-[var(--bg)] text-[var(--text)]'
            : 'card-surface p-6 my-4'
        }
      >
        <div className="max-w-lg w-full space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-[#B54D43] dark:bg-red-950/60 dark:text-red-300">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold font-heading">
            {this.props.fallbackTitle ?? 'Something went wrong while rendering this view'}
          </h2>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            Your local browser data has not been deleted. You can retry rendering this section or return safely to the dashboard.
          </p>
          {isDev && this.state.error && (
            <pre className="text-xs rounded-lg bg-[var(--surface-muted)] border border-[var(--border)] p-3 overflow-x-auto text-[#B54D43]">
              {this.state.error.message}
            </pre>
          )}
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] px-4 py-2 text-sm font-semibold hover:opacity-95 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Retry
            </button>
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold hover:bg-[var(--surface-muted)]"
            >
              <Home className="h-4 w-4" />
              Back to Dashboard
            </a>
          </div>
        </div>
      </div>
    )
  }
}
