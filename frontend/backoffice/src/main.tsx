import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { ApiError } from '@/lib/api-client'
import { Toaster } from '@/components/ui/sonner'
import { loadRichTextEditor } from '@/lib/load-rich-text-editor'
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

// Asking before leaving a page needs this kind of router. The routes themselves are in App.
const router = createBrowserRouter([{ path: '*', element: <App /> }])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <Toaster position="bottom-right" />
    </QueryClientProvider>
  </StrictMode>,
)

// Has the editor ready before a page needs it. A failure is shown when a page does.
const whenIdle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1000))
whenIdle(() => void loadRichTextEditor().catch(() => {}))
