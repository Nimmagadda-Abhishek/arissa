import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import NotFound from './pages/NotFound'

const homeHref = import.meta.env.BASE_URL
const path = window.location.pathname.replace(/\/+$/, '')
const homePath = new URL(homeHref, window.location.origin).pathname.replace(/\/+$/, '')
const isHome = path === homePath || path === homePath + '/index.html'
if (!isHome) document.title = 'Page not found | Arissa'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isHome ? <App /> : <NotFound homeHref={homeHref} />}
  </StrictMode>,
)
