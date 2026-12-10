import { useEffect, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import './App.css'
import { IntroArcade } from './components/IntroArcade'
import { Layout } from './components/Layout'
import { RotaProtegida } from './components/RotaProtegida'
import { AdminInicio } from './pages/AdminInicio'
import { AdminJogos, FormularioJogo } from './pages/AdminJogos'
import { AdminPlataformas } from './pages/AdminPlataformas'
import { AdminGeneros } from './pages/AdminGeneros'
import { AdminPedidos } from './pages/AdminPedidos'
import { AdminPedidoDetalhe } from './pages/AdminPedidoDetalhe'
import { AdminMensagens } from './pages/AdminMensagens'
import { Carrinho, FinalizarPedido } from './pages/Carrinho'
import { MeusPedidos } from './pages/MeusPedidos'
import { Autenticacao } from './pages/Autenticacao'
import { Catalogo } from './pages/Catalogo/Catalogo'
import { DetalheJogo } from './pages/Catalogo/DetalheJogo'
import { Contato } from './pages/Contato'
import { Inicio } from './pages/Inicio'
import { NaoEncontrada } from './pages/NaoEncontrada'
import { Sobre } from './pages/Sobre'

function App() {
  const location = useLocation()
  const navegar = useNavigate()
  const [introAberta, setIntroAberta] = useState(() => {
    const jaViuIntro = sessionStorage.getItem('rg_intro_vista') === '1'
    const entradaInicialCatalogo = location.pathname === '/' && location.search === ''
    return !jaViuIntro && entradaInicialCatalogo
  })

  useEffect(() => {
    // Aguarda a troca efetiva de rota antes de desmontar a intro. Isso evita
    // que a rota raiz tenha um render intermediário do catálogo.
    if (introAberta && location.pathname !== '/') {
      setIntroAberta(false)
    }
  }, [introAberta, location.pathname])

  function fecharIntro() {
    sessionStorage.setItem('rg_intro_vista', '1')
    // Troca a rota antes de desmontar a intro para que o catálogo da rota raiz
    // nunca apareça durante o fechamento da animação CRT.
    if (location.pathname === '/') {
      navegar('/inicio', { replace: true })
      return
    }
    setIntroAberta(false)
  }

  function abrirIntro() {
    setIntroAberta(true)
  }

  return (
    <>
      {introAberta && <IntroArcade aoEntrar={fecharIntro} />}

      <Routes>
        <Route element={<Layout aoAbrirIntro={abrirIntro} />}>
          <Route path="/" element={introAberta ? <Inicio aoAbrirIntro={abrirIntro} /> : <Catalogo />} />
          <Route path="/inicio" element={<Inicio aoAbrirIntro={abrirIntro} />} />
          <Route path="/sobre" element={<Sobre />} />
          <Route path="/contato" element={<Contato />} />
          <Route path="/jogos/:id" element={<DetalheJogo />} />
          <Route path="/carrinho" element={<Carrinho />} />
          <Route path="/login" element={<Autenticacao modo="login" />} />
          <Route path="/cadastrar" element={<Autenticacao modo="cadastro" />} />
          <Route element={<RotaProtegida somenteCliente />}>
            <Route path="/finalizar-pedido" element={<FinalizarPedido />} />
            <Route path="/meus-pedidos" element={<MeusPedidos />} />
          </Route>
          <Route element={<RotaProtegida somenteAdministrador />}>
            <Route path="/admin" element={<AdminInicio />} />
            <Route path="/admin/jogos" element={<AdminJogos />} />
            <Route path="/admin/jogos/novo" element={<FormularioJogo />} />
            <Route path="/admin/jogos/:id/editar" element={<FormularioJogo />} />
            <Route path="/admin/plataformas" element={<AdminPlataformas />} />
            <Route path="/admin/generos" element={<AdminGeneros />} />
            <Route path="/admin/pedidos" element={<AdminPedidos />} />
            <Route path="/admin/pedidos/:id" element={<AdminPedidoDetalhe />} />
            <Route path="/admin/mensagens" element={<AdminMensagens />} />
          </Route>
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </>
  )
}

export default App
