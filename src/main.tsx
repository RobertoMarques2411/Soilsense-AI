import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'sonner'
import '@/locales/i18n'
import '@/index.css'
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary'
import { AppProvider } from '@/app/providers/AppProvider'
import { App } from '@/App'

const rootEl = document.getElementById('root')
if (!rootEl) {
  throw new Error('Root element #root not found in document.')
}

createRoot(rootEl).render(
  <StrictMode>
    <ErrorBoundary scope="root" fallbackTitle="SoilSense AI encountered an unexpected error">
      <AppProvider>
        <App />
        <Toaster position="top-right" richColors closeButton />
      </AppProvider>
    </ErrorBoundary>
  </StrictMode>,
)
