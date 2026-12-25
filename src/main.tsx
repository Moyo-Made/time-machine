import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { installDebugHandle } from './debug.ts'

if (import.meta.env.DEV) installDebugHandle()

const address = new URLSearchParams(location.search)
const Page = address.has('lab')
  ? lazy(() => import('./lab/LabApp.tsx'))
  : address.has('read')
    ? lazy(() => import('./visit/ReadingPage.tsx'))
    : lazy(() => import('./visit/Visit.tsx'))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  </StrictMode>,
)
