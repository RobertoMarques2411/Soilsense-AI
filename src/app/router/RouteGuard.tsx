import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '@/app/providers/AppProvider'

export function RouteGuard() {
  const { isAuthenticated, sessionReady } = useApp()
  const location = useLocation()

  if (!sessionReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--text-muted)] text-sm">
        Loading SoilSense AI…
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return <Outlet />
}
