/**
 * Browser entry point.
 * StrictMode is intentionally enabled so hook and permission regressions surface
 * during development. The theme is applied by ClubDeskProvider after hydration.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

const container = document.getElementById('root')
if (!container) throw new Error('Club Desk could not find #root in index.html.')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
