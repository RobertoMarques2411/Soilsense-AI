import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import '@/locales/i18n'
import { AppProvider } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { LoginPage } from '@/pages/LoginPage'
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary'

describe('UI Components', () => {
  it('renders DataSourceBadge with honest label', () => {
    render(<DataSourceBadge source="demo_data" />)
    expect(screen.getByText('Demo Data')).toBeInTheDocument()
  })

  it('renders LoginPage with working Continue as Demo button without backend', async () => {
    render(
      <AppProvider>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AppProvider>,
    )

    const demoBtn = screen.getByTestId('demo-login-btn')
    expect(demoBtn).toBeInTheDocument()
    fireEvent.click(demoBtn)
    await waitFor(() => {
      expect(demoBtn).not.toBeDisabled()
    })
  })

  it('ErrorBoundary catches render errors cleanly with Retry action', () => {
    const Boom = () => {
      throw new Error('Test boom')
    }
    const spy = console.error
    console.error = () => {}
    try {
      render(
        <ErrorBoundary scope="feature">
          <Boom />
        </ErrorBoundary>,
      )
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(screen.getByText('Retry')).toBeInTheDocument()
    } finally {
      console.error = spy
    }
  })
})
