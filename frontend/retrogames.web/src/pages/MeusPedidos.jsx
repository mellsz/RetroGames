import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { pedidoApi } from '../api/servicos'
import { obterMensagemErro } from '../api/erros'
import { formatarPreco } from '../lib/formato'
import { useConfirmacao } from '../contexts/ConfirmacaoContext'

const capasJogos = import.meta.glob('../assets/jogos/*', {
  eager: true,
  query: '?url',
  import: 'default',
})

function normalizarNome(valor = '') {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

function obterCapaLocal(nome = '') {
  const nomeNormalizado = normalizarNome(nome)
  const capasExatas = {
    [normalizarNome('Phantasy Star IV')]: 'Phantasy_Star_EotM_cover_MegaDrive.jpg',
    [normalizarNome('Sonic the Hedgehog 2')]: 'Sonic_Megadrive.jpg',
    [normalizarNome('The Legend of Zelda Ocarina of Time')]: 'The_Legend_of_Zelda_nintendo64.jpg',
  }
  const capaExata = capasExatas[nomeNormalizado]
  const encontrada = capaExata && Object.entries(capasJogos).find(([caminho]) => caminho.endsWith(capaExata))
  if (encontrada) return encontrada[1]
  return Object.entries(capasJogos).find(([caminho]) => {
    const nomeArquivo = normalizarNome(caminho.split('/').pop().replace(/\.[^.]+$/, ''))
    return nomeNormalizado.includes(nomeArquivo) || nomeArquivo.includes(nomeNormalizado)
  })?.[1]
}

function IconeVoltar() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
}

function IconeCalendario() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9h17" /></svg>
}

function IconeCaixa() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 8 8-4 8 4-8 4-8-4Z" /><path d="M4 8v8l8 4 8-4V8M12 12v8" /></svg>
}

function IconeRelogio() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.2 2" /></svg>
}

function IconeCheck() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
}

function IconeX() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
}

function IconeChevron() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
}

function dataPedido(valor) {
  const data = new Date(`${valor}Z`.replace('ZZ', 'Z'))
  return Number.isNaN(data.getTime()) ? new Date(valor) : data
}

function situacaoVisual(pedido) {
  const situacao = (pedido.situacao || '').toLowerCase()
  if (pedido.idSituacao === 4 || situacao.includes('cancel')) return { chave: 'cancelado', rotulo: 'Cancelado', icone: IconeX }
  if (pedido.idSituacao === 1 || situacao.includes('pend')) return { chave: 'pendente', rotulo: 'Pendente', icone: IconeRelogio }
  return { chave: 'confirmado', rotulo: 'Confirmado', icone: IconeCheck }
}

export function MeusPedidos() {
  const confirmar = useConfirmacao()
  const [pedidos, setPedidos] = useState([])
  const [filtro, setFiltro] = useState('todos')
  const [ordem, setOrdem] = useState('recentes')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [cancelando, setCancelando] = useState(null)
  const [pedidoAberto, setPedidoAberto] = useState(null)
  const [params] = useSearchParams()

  async function carregar() {
    setCarregando(true); setErro('')
    try { setPedidos(await pedidoApi.meus()) }
    catch (error) { setErro(obterMensagemErro(error)) }
    finally { setCarregando(false) }
  }

  useEffect(() => { carregar() }, [])

  async function cancelar(pedido) {
    if (!await confirmar(`Cancelar o pedido #${pedido.id}? As unidades voltarão ao estoque.`, { titulo: 'Cancelar pedido', confirmarTexto: 'Cancelar pedido', destrutiva: true })) return
    setCancelando(pedido.id); setErro(''); setSucesso('')
    try { await pedidoApi.cancelar(pedido.id); setSucesso(`Pedido #${pedido.id} cancelado. O estoque foi atualizado.`); await carregar() }
    catch (error) { setErro(obterMensagemErro(error)) }
    finally { setCancelando(null) }
  }

  const pedidosVisiveis = useMemo(() => pedidos
    .filter((pedido) => filtro === 'todos' || situacaoVisual(pedido).chave === filtro)
    .sort((a, b) => {
      const diferenca = dataPedido(b.dataPedido).getTime() - dataPedido(a.dataPedido).getTime()
      return ordem === 'recentes' ? diferenca : -diferenca
    }), [pedidos, filtro, ordem])

  const opcoesFiltro = [
    ['todos', 'Todos'],
    ['pendente', 'Pendentes'],
    ['confirmado', 'Confirmados'],
    ['cancelado', 'Cancelados'],
  ]

  return <section className="rg-compras rg-meus-pedidos rg-pagina-enter">
    <header className="rg-meus-pedidos-cabecalho">
      <Link className="rg-carrinho-voltar" to="/"><IconeVoltar /><span>Continuar comprando</span></Link>
      <p className="rg-admin-etiqueta">Área do cliente</p>
      <h1>Meus pedidos</h1>
      <p className="rg-meus-pedidos-descricao">Acompanhe o histórico e o status das suas compras.</p>
    </header>

    {params.get('confirmado') && <p className="rg-form-sucesso" role="status">Pedido #{params.get('confirmado')} recebido com sucesso.</p>}
    {sucesso && <p className="rg-form-sucesso" role="status">{sucesso}</p>}
    {erro && <p className="rg-form-alerta" role="alert">{erro}</p>}

    <div className="rg-meus-pedidos-filtros" role="group" aria-label="Filtrar pedidos">
      {opcoesFiltro.map(([valor, rotulo]) => <button key={valor} type="button" className={filtro === valor ? 'ativo' : ''} onClick={() => setFiltro(valor)}>{rotulo}</button>)}
      <label className="rg-meus-pedidos-ordem"><IconeCalendario /><span className="visually-hidden">Ordenar pedidos</span><select value={ordem} onChange={(evento) => setOrdem(evento.target.value)}><option value="recentes">Mais recentes</option><option value="antigos">Mais antigos</option></select></label>
    </div>

    {carregando && <p className="rg-meus-pedidos-estado">Carregando pedidos...</p>}
    {!carregando && !erro && pedidos.length === 0 && <p className="rg-meus-pedidos-estado">Você ainda não fez nenhum pedido.</p>}
    {!carregando && !erro && pedidos.length > 0 && pedidosVisiveis.length === 0 && <p className="rg-meus-pedidos-estado">Nenhum pedido encontrado nesse filtro.</p>}

    <div className="rg-pedidos-lista">
      {pedidosVisiveis.map((pedido) => {
        const visual = situacaoVisual(pedido)
        const StatusIcone = visual.icone
        const itens = pedido.itens || []
        const aberto = pedidoAberto === pedido.id
        const frete = Number(pedido.frete ?? 0)
        const subtotal = Number(pedido.total) - frete
        return <article key={pedido.id} className={`rg-pedido-card rg-meus-pedido-card${aberto ? ' rg-meus-pedido-card--aberto' : ''}`} role="button" tabIndex="0" aria-expanded={aberto} onClick={() => setPedidoAberto((atual) => atual === pedido.id ? null : pedido.id)} onKeyDown={(evento) => { if (evento.key === 'Enter' || evento.key === ' ') { evento.preventDefault(); setPedidoAberto((atual) => atual === pedido.id ? null : pedido.id) } }}>
          <div className="rg-meus-pedido-cabecalho-card">
            <div className="rg-meus-pedido-identificacao"><strong>Pedido #{pedido.id}</strong><time dateTime={pedido.dataPedido}><IconeCalendario />{dataPedido(pedido.dataPedido).toLocaleDateString('pt-BR')}</time></div>
            <div className="rg-meus-pedido-capas" aria-label={`${itens.length} ${itens.length === 1 ? 'item' : 'itens'} do pedido`}>
              {itens.slice(0, 3).map((item) => { const capa = item.imagem || obterCapaLocal(item.nomeJogo); return <span className="rg-meus-pedido-capa" key={item.idJogo}>{capa ? <img src={capa} alt={`Capa de ${item.nomeJogo}`} /> : <IconeCaixa />}</span> })}
            </div>
            <div className="rg-meus-pedido-resumo"><span><IconeCaixa />{itens.length} {itens.length === 1 ? 'item' : 'itens'}</span><strong>Total: <b>{formatarPreco(pedido.total)}</b></strong></div>
            <div className="rg-meus-pedido-status"><span className={`rg-meus-pedido-situacao rg-meus-pedido-situacao--${visual.chave}`}><StatusIcone />{visual.rotulo}</span></div>
            <span className="rg-meus-pedido-chevron" aria-hidden="true"><IconeChevron /></span>
          </div>
          <div className="rg-meus-pedido-detalhes" aria-hidden={!aberto} onClick={(evento) => evento.stopPropagation()}>
            <div className="rg-meus-pedido-detalhes-conteudo">
              <div className="rg-meus-pedido-detalhes-cabecalho"><strong>Itens do pedido</strong><span>{itens.length} {itens.length === 1 ? 'item' : 'itens'}</span></div>
              <div className="rg-meus-pedido-detalhes-lista">
                {itens.map((item) => <div className="rg-meus-pedido-detalhe-item" key={item.idJogo}><span>{item.nomeJogo}</span><span>{item.quantidade} × {formatarPreco(item.valorUnitario)}</span><strong>{formatarPreco(item.subtotal ?? item.valorUnitario * item.quantidade)}</strong></div>)}
              </div>
              <div className="rg-meus-pedido-detalhes-total"><span>Subtotal</span><strong>{formatarPreco(subtotal)}</strong><span>Frete</span><strong className={frete === 0 ? 'rg-meus-pedido-frete-gratis' : ''}>{frete === 0 ? 'Frete grátis' : formatarPreco(frete)}</strong><b>Total</b><b>{formatarPreco(pedido.total)}</b></div>
              {pedido.idSituacao === 1 && <button type="button" className="rg-meus-pedido-cancelar rg-meus-pedido-cancelar-detalhe" onClick={() => cancelar(pedido)} disabled={cancelando === pedido.id}>{cancelando === pedido.id ? 'Cancelando...' : 'Cancelar pedido'}</button>}
            </div>
          </div>
        </article>
      })}
    </div>
  </section>
}
