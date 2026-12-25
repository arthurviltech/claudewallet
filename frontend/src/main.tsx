import { createTheme, CssBaseline, ThemeProvider } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './App'
import { NotifyProvider } from './components/Notify'

const theme = createTheme({
  palette: {
    primary: { main: '#14505c' }, success: { main: '#1b7a4b' }, error: { main: '#ad3545' },
    background: { default: '#f4f7f7' }, text: { primary: '#12272e' },
  },
  typography: { fontFamily: 'Figtree, system-ui, sans-serif' },
  shape: { borderRadius: 10 },
})
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 10_000 } } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <NotifyProvider>
          <BrowserRouter><App /></BrowserRouter>
        </NotifyProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </StrictMode>,
)
