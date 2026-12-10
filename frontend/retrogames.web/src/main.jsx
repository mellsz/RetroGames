import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './index.css'
import App from './App.jsx'
import { AutenticacaoProvider } from './contexts/AutenticacaoContext.jsx'
import { CarrinhoProvider } from './contexts/CarrinhoContext.jsx'
import { ConfirmacaoProvider } from './contexts/ConfirmacaoContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AutenticacaoProvider>
        <CarrinhoProvider><ConfirmacaoProvider><App /></ConfirmacaoProvider></CarrinhoProvider>
      </AutenticacaoProvider>
    </BrowserRouter>
  </StrictMode>,
)
