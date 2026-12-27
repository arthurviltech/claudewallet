import { createTheme, ThemeProvider } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { NotifyProvider } from '../components/Notify'

export function renderWithProviders(ui: ReactElement, options?: RenderOptions) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <ThemeProvider theme={createTheme()}>
        <NotifyProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </NotifyProvider>
      </ThemeProvider>
    </QueryClientProvider>,
    options,
  )
}
