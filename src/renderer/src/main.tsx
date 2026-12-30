import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app'
import { OutputPages } from './components/output-pages'
import { PhotoprintProvider } from './state/photoprint-context'
import './styles/global.css'

const isOutput = window.location.hash === '#output'

createRoot(document.getElementById('root')!).render(
  isOutput ? (
    <OutputPages />
  ) : (
    <StrictMode>
      <PhotoprintProvider>
        <App />
      </PhotoprintProvider>
    </StrictMode>
  )
)
