import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { pedidoApi } from '../api/servicos'
import { obterMensagemErro } from '../api/erros'
import { formatarPreco } from '../lib/formato'
import iconeCasa from '../assets/admin-icons/home-outline.svg'
import iconeCamadas from '../assets/admin-icons/layers-outline.svg'
import iconeCubo from '../assets/admin-icons/cube-outline.svg'
import iconeCalendario from '../assets/admin-icons/calendar-clear-outline.svg'
import iconeOlho from '../assets/admin-icons/eye-outline.svg'

const TAMANHO_PAGINA = 5
const SITUACOES_PADRAO = [
  { id: 1, descricao: 'Pendente' },
  { id: 2, descricao: 'Pago' },
  { id: 3, descricao: 'Enviado' },
  { id: 4, descricao: 'Cancelado' },
]
const PERIODOS = [
  { valor: '7', label: 'Últimos 7 dias' },
  { valor: '30', label: 'Últimos 30 dias' },
  { valor: '90', label: 'Últimos 90 dias' },
  { valor: 'todos', label: 'Todos os períodos' },
]

function obterData(data) {
  if (!data) return null
  const valor = typeof data === 'string' && !data.endsWith('Z') ? `${data}Z` : data
  const resultado = new Date(valor)
  return Number.isNaN(resultado.getTime()) ? null : resultado
}

function formatarDataHora(data) {
  const valor = obterData(data)
  if (!valor) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(valor).replace(',', ' ·')
}

function classeSituacao(idSituacao) {
  return ({ 1: 'pendente', 2: 'pago', 3: 'enviado', 4: 'cancelado' })[idSituacao] ?? 'pendente'
}

function IconeCard({ src }) {
  return <span className="rg-admin-pedidos-card-icone"><img src={src} alt="" aria-hidden="true" /></span>
}

export function AdminPedidos() {
  const paginaRef = useRef(null)
  const [pedidos, setPedidos] = useState([])
  const [situacoes, setSituacoes] = useState(SITUACOES_PADRAO)
  const [busca, setBusca] = useState('')
  const [filtroSituacao, setFiltroSituacao] = useState('')
  const [periodo, setPeriodo] = useState('30')
  const [pagina, setPagina] = useState(1)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  async function carregar() {
    setCarregando(true)
    setErro('')
    try {
      const [listaPedidos, listaSituacoes] = await Promise.all([pedidoApi.listar(), pedidoApi.situacoes()])
      setPedidos(listaPedidos)
      if (listaSituacoes?.length) setSituacoes(listaSituacoes)
    } catch (error) {
      setErro(obterMensagemErro(error))
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  useEffect(() => {
    function fecharFiltrosAbertos() {
      paginaRef.current?.querySelectorAll('.rg-admin-pedidos-seletor[open]').forEach((seletor) => {
        seletor.removeAttribute('open')
      })
    }

    function aoClicarFora(evento) {
      if (evento.target.closest('.rg-admin-pedidos-seletor')) return
      fecharFiltrosAbertos()
    }

    function aoPressionarTecla(evento) {
      if (evento.key === 'Escape') fecharFiltrosAbertos()
    }

    document.addEventListener('pointerdown', aoClicarFora)
    document.addEventListener('keydown', aoPressionarTecla)
    return () => {
      document.removeEventListener('pointerdown', aoClicarFora)
      document.removeEventListener('keydown', aoPressionarTecla)
    }
  }, [])

  const pedidosOrdenados = useMemo(() => [...pedidos].sort((a, b) => (obterData(b.dataPedido)?.getTime() ?? 0) - (obterData(a.dataPedido)?.getTime() ?? 0)), [pedidos])
  const pedidosEmOrdemDeCriacao = useMemo(() => [...pedidos].sort((a, b) => {
    const diferencaData = (obterData(a.dataPedido)?.getTime() ?? 0) - (obterData(b.dataPedido)?.getTime() ?? 0)
    return diferencaData || Number(a.id) - Number(b.id)
  }), [pedidos])
  const numeroVisualPorId = useMemo(() => new Map(pedidosEmOrdemDeCriacao.map((pedido, indice) => [pedido.id, indice + 1])), [pedidosEmOrdemDeCriacao])

  const pedidosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const limite = periodo === 'todos' ? null : new Date(Date.now() - Number(periodo) * 24 * 60 * 60 * 1000)
    return pedidosOrdenados.filter((pedido) => {
      const cliente = pedido.nomeCliente || `#${pedido.idUsuario}`
      const numero = numeroVisualPorId.get(pedido.id) ?? pedido.id
      const correspondeBusca = !termo || `#${numero} #${pedido.id} ${cliente}`.toLowerCase().includes(termo)
      const correspondeSituacao = !filtroSituacao || String(pedido.idSituacao) === filtroSituacao
      const data = obterData(pedido.dataPedido)
      const correspondePeriodo = !limite || (data && data >= limite)
      return correspondeBusca && correspondeSituacao && correspondePeriodo
    })
  }, [busca, filtroSituacao, numeroVisualPorId, pedidosOrdenados, periodo])

  const pedidosPagina = pedidosFiltrados.slice((pagina - 1) * TAMANHO_PAGINA, pagina * TAMANHO_PAGINA)
  const totalPaginas = Math.max(1, Math.ceil(pedidosFiltrados.length / TAMANHO_PAGINA))
  const primeiroItem = pedidosFiltrados.length === 0 ? 0 : (pagina - 1) * TAMANHO_PAGINA + 1
  const ultimoItem = Math.min(pagina * TAMANHO_PAGINA, pedidosFiltrados.length)
  const pendentes = pedidos.filter((pedido) => Number(pedido.idSituacao) === 1).length
  const situacaoSelecionada = situacoes.find((situacao) => String(situacao.id) === filtroSituacao)?.descricao ?? 'Todas'
  const periodoSelecionado = PERIODOS.find((item) => item.valor === periodo)?.label ?? 'Últimos 30 dias'

  function atualizarFiltro(setter, valor) {
    setter(valor)
    setPagina(1)
  }

  return (
    <section ref={paginaRef} className="rg-admin-pedidos-page rg-pagina-enter">
      <nav className="rg-admin-jogos-breadcrumb" aria-label="Caminho de navegação">
        <Link className="rg-admin-jogos-casa" to="/admin" aria-label="Voltar ao painel administrativo"><img src={iconeCasa} alt="" aria-hidden="true" /></Link>
        <Link className="rg-admin-jogos-breadcrumb-link" to="/admin">Administração</Link>
        <b aria-hidden="true">›</b>
        <strong>Pedidos</strong>
      </nav>

      <header className="rg-admin-pedidos-cabecalho">
        <h1>Gestão de pedidos</h1>
        <p>Acompanhe e gerencie os pedidos realizados na loja.</p>
      </header>

      <div className="rg-admin-pedidos-resumos" aria-label="Resumo dos pedidos">
        <article className="rg-admin-pedidos-resumo"><IconeCard src={iconeCamadas} /><div><span>Pedidos totais</span><strong>{pedidos.length}</strong></div></article>
        <article className="rg-admin-pedidos-resumo"><IconeCard src={iconeCubo} /><div><span>Pedidos pendentes</span><strong>{pendentes}</strong></div></article>
      </div>

      <div className="rg-admin-pedidos-filtros">
        <label className="rg-admin-pedidos-busca"><span aria-hidden="true">⌕</span><input value={busca} onChange={(evento) => atualizarFiltro(setBusca, evento.target.value)} placeholder="Buscar por pedido ou cliente..." /></label>
        <details className="rg-admin-pedidos-seletor rg-seletor-personalizado">
          <summary aria-label="Selecionar situação"><span><strong>Situação:</strong> {situacaoSelecionada}</span><span className="rg-seletor-seta" aria-hidden="true" /></summary>
          <div className="rg-seletor-opcoes" role="listbox" aria-label="Situações dos pedidos">
            <button type="button" role="option" aria-selected={!filtroSituacao} onClick={(evento) => { atualizarFiltro(setFiltroSituacao, ''); evento.currentTarget.closest('details')?.removeAttribute('open') }}>Todas</button>
            {situacoes.map((situacao) => <button type="button" role="option" aria-selected={String(situacao.id) === filtroSituacao} key={situacao.id} onClick={(evento) => { atualizarFiltro(setFiltroSituacao, String(situacao.id)); evento.currentTarget.closest('details')?.removeAttribute('open') }}>{situacao.descricao}</button>)}
          </div>
        </details>
        <details className="rg-admin-pedidos-seletor rg-seletor-personalizado">
          <summary aria-label="Selecionar período"><span className="rg-admin-pedidos-periodo-label"><img src={iconeCalendario} alt="" aria-hidden="true" />{periodoSelecionado}</span><span className="rg-seletor-seta" aria-hidden="true" /></summary>
          <div className="rg-seletor-opcoes" role="listbox" aria-label="Períodos dos pedidos">
            {PERIODOS.map((item) => <button type="button" role="option" aria-selected={item.valor === periodo} key={item.valor} onClick={(evento) => { atualizarFiltro(setPeriodo, item.valor); evento.currentTarget.closest('details')?.removeAttribute('open') }}>{item.label}</button>)}
          </div>
        </details>
      </div>

      {erro && <p className="rg-form-alerta" role="alert">{erro}</p>}
      {carregando && <p className="rg-admin-jogos-estado">Carregando pedidos...</p>}
      {!carregando && pedidosFiltrados.length === 0 && <p className="rg-admin-jogos-estado">Nenhum pedido encontrado para os filtros selecionados.</p>}
      {!carregando && pedidosFiltrados.length > 0 && <div className="rg-admin-pedidos-tabela-wrap"><table className="rg-admin-pedidos-tabela"><thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Total</th><th>Situação</th><th>Ações</th></tr></thead><tbody>{pedidosPagina.map((pedido) => { const classe = classeSituacao(pedido.idSituacao); const situacao = situacoes.find((item) => Number(item.id) === Number(pedido.idSituacao))?.descricao ?? 'Desconhecida'; const cliente = pedido.nomeCliente || `#${pedido.idUsuario}`; const numeroVisual = numeroVisualPorId.get(pedido.id) ?? pedido.id; return <tr key={pedido.id}><td><strong>#{numeroVisual}</strong></td><td>{cliente}</td><td>{formatarDataHora(pedido.dataPedido)}</td><td>{formatarPreco(pedido.total)}</td><td><span className={`rg-admin-pedidos-status rg-admin-pedidos-status--${classe}`}><i aria-hidden="true" />{situacao}</span></td><td><Link className="rg-admin-pedidos-ver" to={`/admin/pedidos/${pedido.id}?numero=${numeroVisual}`}><img className="rg-admin-pedidos-olho" src={iconeOlho} alt="" aria-hidden="true" />Ver pedido</Link></td></tr> })}</tbody></table></div>}
      {!carregando && pedidosFiltrados.length > 0 && <div className="rg-admin-pedidos-rodape"><span>Mostrando {primeiroItem}–{ultimoItem} de {pedidosFiltrados.length} pedidos</span>{totalPaginas > 1 && <div className="rg-admin-pedidos-paginacao"><button type="button" aria-label="Página anterior" disabled={pagina <= 1} onClick={() => setPagina((atual) => atual - 1)}>‹</button>{Array.from({ length: totalPaginas }, (_, indice) => indice + 1).map((numero) => <button type="button" className={numero === pagina ? 'ativo' : ''} key={numero} onClick={() => setPagina(numero)}>{numero}</button>)}<button type="button" aria-label="Próxima página" disabled={pagina >= totalPaginas} onClick={() => setPagina((atual) => atual + 1)}>›</button></div>}</div>}
    </section>
  )
}
