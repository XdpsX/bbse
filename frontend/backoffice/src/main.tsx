import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router'
import { ApiError } from '@/lib/api-client'
import { Toaster } from '@/components/ui/sonner'
import { startTheme } from '@/lib/theme'
import { App } from './app'
import './i18n'
import './index.css'

startTheme()

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Asking again does not help when the request itself was refused.
      retry: (failures, error) => !(error instanceof ApiError && error.status >= 400 && error.status < 500) && failures < 1,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
      <Toaster position="bottom-right" />
    </QueryClientProvider>
  </StrictMode>,
)
