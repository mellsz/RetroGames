import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obterMensagemErro } from '../api/erros'
import { jogoApi, pedidoApi } from '../api/servicos'
import { formatarPreco } from '../lib/formato'
import { registrarAtividadeAdministrativa } from '../lib/atividadeAdministrativa'
import iconeCasa from '../assets/admin-icons/home-outline.svg'
import iconeCamadas from '../assets/admin-icons/layers-outline.svg'
import iconeCalendario from '../assets/admin-icons/calendar-clear-outline.svg'
import iconeCubo from '../assets/admin-icons/cube-outline.svg'
import iconeControle from '../assets/admin-icons/game-controller-outline.svg'
import iconeEnergia from '../assets/admin-icons/power-outline.svg'
import { useConfirmacao } from '../contexts/ConfirmacaoContext'

const SITUACOES_PADRAO = [
  { id: 1, descricao: 'Pendente' },
  { id: 2, descricao: 'Pago' },
  { id: 3, descricao: 'Enviado' },
  { id: 4, descricao: 'Cancelado' },
]

const capasJogos = import.meta.glob('../assets/jogos/*', { eager: true, query: '?url', import: 'default' })

function normalizarNome(valor = '') {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

function obterCapaLocal(nome) {
  const nomeNormalizado = normalizarNome(nome)
  if (!nomeNormalizado) return undefined

  const capasExatas = {
    [normalizarNome('Adventure')]: 'Adventure_Atari.jpg',
    [normalizarNome('Castlevania: Symphony of the Night')]: 'Castlevania_Symphony_of_the_Night_Capa_playstation.jpg',
    [normalizarNome('Chrono Trigger')]: 'Chrono_Trigger_SuperNintendo.jpg',
    [normalizarNome('Final Fantasy VII')]: 'Final_Fantasy_VII_Playstation.jpg',
    [normalizarNome('Gran Turismo 2')]: 'GranTurismo2_Playstation.jpg',
    [normalizarNome('Mario Kart 64')]: 'Mario_Kart_64_nintendo64.jpg',
    [normalizarNome('Mega Man 2')]: 'Megaman2_box_Nintendo.jpg',
    [normalizarNome('NiGHTS into Dreams')]: 'Nights_into_Dreams_capa_SegaSaturn.png',
    [normalizarNome('Phantasy Star IV')]: 'Phantasy_Star_EotM_cover_MegaDrive.jpg',
    [normalizarNome('Pitfall!')]: 'Pitfall_Atari.jpg',
    [normalizarNome('Sonic the Hedgehog 2')]: 'Sonic_Megadrive.jpg',
    [normalizarNome('Street Fighter II Turbo')]: 'Street_Fighter_II_Turbo_SuperNintendo.jpg',
    [normalizarNome('Streets of Rage 2')]: 'Streets of Rage 2_Megadrive.jpg',
    [normalizarNome('Super Mario 64')]: 'Super_Mario_64_front_nintendo64.jpg',
    [normalizarNome('Super Mario Bros.')]: 'Super_Mario_Bros._box_nintendo.png',
    [normalizarNome('Super Metroid')]: 'Super_Metroid_SuperNintendo.jpg',
    [normalizarNome('Super Mario World')]: 'Super-Mario-World_SuperNintendo.jpg',
    [normalizarNome('Superman')]: 'Superman_Atari_2600_capa.jpg',
    [normalizarNome('Tekken 3')]: 'Tekken_3_capa_playstation.png',
    [normalizarNome('River Raid')]: 'River_Raid_Atari2600.jpg',
    [normalizarNome('The Legend of Zelda Ocarina of Time')]: 'The_Legend_of_Zelda_nintendo64.jpg',
  }
  const capaExata = capasExatas[nomeNormalizado]
  const encontrada = Object.entries(capasJogos).find(([caminho]) => caminho.endsWith(capaExata ?? ''))
  if (encontrada) return encontrada[1]
  return Object.entries(capasJogos).find(([caminho]) => {
    const nomeArquivo = normalizarNome(caminho.split('/').pop().replace(/\.[^.]+$/, ''))
    return nomeNormalizado.includes(nomeArquivo) || nomeArquivo.includes(nomeNormalizado)
  })?.[1]
}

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

function IconeResumo({ src }) {
  return <span className="rg-admin-pedido-detalhe-resumo-icone"><img src={src} alt="" aria-hidden="true" /></span>
}

export function AdminPedidoDetalhe() {
  const confirmar = useConfirmacao()
  const { id } = useParams()
  const numeroVisual = id
  const seletorSituacaoRef = useRef(null)
  const [pedido, setPedido] = useState(null)
  const [jogos, setJogos] = useState({})
  const [situacoes, setSituacoes] = useState(SITUACOES_PADRAO)
  const [situacaoSelecionada, setSituacaoSelecionada] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  useEffect(() => {
    let ativo = true

    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        const [detalhe, listaSituacoes] = await Promise.all([pedidoApi.buscarPorId(id), pedidoApi.situacoes().catch(() => [])])
        const paresJogos = await Promise.all(detalhe.itens.map(async (item) => {
          try {
            return [item.idJogo, await jogoApi.buscarPorId(item.idJogo)]
          } catch {
            return [item.idJogo, null]
          }
        }))
        if (!ativo) return
        setPedido(detalhe)
        setJogos(Object.fromEntries(paresJogos))
        if (listaSituacoes.length) setSituacoes(listaSituacoes)
        setSituacaoSelecionada(String(detalhe.idSituacao))
      } catch (error) {
        if (ativo) setErro(obterMensagemErro(error))
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregar()
    return () => { ativo = false }
  }, [id])

  useEffect(() => {
    function fecharSeletor(evento) {
      if (!seletorSituacaoRef.current?.contains(evento.target)) seletorSituacaoRef.current?.removeAttribute('open')
    }

    function fecharComEscape(evento) {
      if (evento.key === 'Escape') seletorSituacaoRef.current?.removeAttribute('open')
    }

    document.addEventListener('pointerdown', fecharSeletor)
    document.addEventListener('keydown', fecharComEscape)
    return () => {
      document.removeEventListener('pointerdown', fecharSeletor)
      document.removeEventListener('keydown', fecharComEscape)
    }
  }, [])

  const subtotal = useMemo(() => pedido?.itens?.reduce((total, item) => total + Number(item.subtotal ?? item.valorUnitario * item.quantidade), 0) ?? 0, [pedido])
  const situacaoAtual = situacoes.find((situacao) => String(situacao.id) === String(pedido?.idSituacao))?.descricao ?? pedido?.situacao ?? '—'
  const situacaoSelecionadaDescricao = situacoes.find((situacao) => String(situacao.id) === String(situacaoSelecionada))?.descricao ?? 'Selecione uma situação'

  async function salvarSituacao() {
    const proximaSituacao = Number(situacaoSelecionada)
    if (!pedido || !proximaSituacao || proximaSituacao === Number(pedido.idSituacao)) return
    const descricao = situacoes.find((situacao) => situacao.id === proximaSituacao)?.descricao ?? 'selecionada'
    if (!await confirmar(`Alterar o pedido #${pedido.id} para ${descricao.toLowerCase()}?`, { titulo: 'Alterar situação do pedido', confirmarTexto: 'Salvar alteração' })) return
    setSalvando(true)
    setErro('')
    setSucesso('')
    try {
      await pedidoApi.alterarSituacao(pedido.id, proximaSituacao)
      registrarAtividadeAdministrativa({ tipo: 'pedido', titulo: 'Pedido atualizado', detalhe: `Pedido #${numeroVisual} · ${descricao}` })
      setSucesso('Situação do pedido atualizada com sucesso.')
      const atualizado = await pedidoApi.buscarPorId(id)
      setPedido(atualizado)
      setSituacaoSelecionada(String(atualizado.idSituacao))
    } catch (error) {
      setErro(obterMensagemErro(error))
    } finally {
      setSalvando(false)
    }
  }

  if (carregando) return <section className="rg-admin-pedido-detalhe rg-pagina-enter"><p className="rg-admin-jogos-estado">Carregando detalhes do pedido...</p></section>

  if (erro || !pedido) {
    return (
      <section className="rg-admin-pedido-detalhe rg-pagina-enter">
        <Link className="rg-admin-pedido-detalhe-voltar" to="/admin/pedidos">← Voltar para pedidos</Link>
        <p className="rg-form-alerta" role="alert">{erro || 'Pedido não encontrado.'}</p>
      </section>
    )
  }

  return (
    <section className="rg-admin-pedido-detalhe rg-pagina-enter">
      <nav className="rg-admin-jogos-breadcrumb" aria-label="Caminho de navegação">
        <Link className="rg-admin-jogos-casa" to="/admin" aria-label="Voltar ao painel administrativo"><img src={iconeCasa} alt="" aria-hidden="true" /></Link>
        <Link className="rg-admin-jogos-breadcrumb-link" to="/admin">Administração</Link>
        <b aria-hidden="true">›</b>
        <Link className="rg-admin-jogos-breadcrumb-link" to="/admin/pedidos">Pedidos</Link>
        <b aria-hidden="true">›</b>
        <strong>Detalhes</strong>
      </nav>

      <header className="rg-admin-pedido-detalhe-cabecalho">
        <h1>Detalhes do pedido</h1>
        <p>Visualize as informações do pedido e gerencie sua situação.</p>
      </header>

      <div className="rg-admin-pedido-detalhe-resumo" aria-label="Resumo do pedido">
        <div><IconeResumo src={iconeCamadas} /><span>Pedido</span><strong>#{numeroVisual}</strong></div>
        <div><IconeResumo src={iconeCalendario} /><span>Data do pedido</span><strong>{formatarDataHora(pedido.dataPedido)}</strong></div>
        <div><IconeResumo src={iconeEnergia} /><span>Situação atual</span><strong><em className={`rg-admin-pedido-detalhe-status rg-admin-pedido-detalhe-status--${classeSituacao(pedido.idSituacao)}`}><i aria-hidden="true" />{situacaoAtual}</em></strong></div>
        <div><IconeResumo src={iconeControle} /><span>Cliente</span><strong>{pedido.nomeCliente || `#${pedido.idUsuario}`}</strong></div>
        <div><IconeResumo src={iconeCubo} /><span>Total do pedido</span><strong>{formatarPreco(pedido.total)}</strong></div>
      </div>

      <section className="rg-admin-pedido-detalhe-alteracao" aria-label="Alterar situação do pedido">
        <strong>Alterar situação do pedido:</strong>
        <details ref={seletorSituacaoRef} className="rg-admin-pedido-detalhe-seletor rg-seletor-personalizado">
          <summary aria-label="Selecionar situação do pedido"><span>{situacaoSelecionadaDescricao}</span><span className="rg-seletor-seta" aria-hidden="true" /></summary>
          <div className="rg-seletor-opcoes" role="listbox" aria-label="Situações do pedido">
            {situacoes.map((situacao) => <button type="button" role="option" aria-selected={String(situacao.id) === String(situacaoSelecionada)} key={situacao.id} onClick={() => { setSituacaoSelecionada(String(situacao.id)); seletorSituacaoRef.current?.removeAttribute('open') }}>{situacao.descricao}</button>)}
          </div>
        </details>
        <button className="rg-admin-pedido-detalhe-salvar" type="button" onClick={salvarSituacao} disabled={salvando || Number(situacaoSelecionada) === Number(pedido.idSituacao)}><span aria-hidden="true">✓</span>{salvando ? 'Salvando...' : 'Salvar alteração'}</button>
      </section>

      {erro && <p className="rg-form-alerta" role="alert">{erro}</p>}
      {sucesso && <p className="rg-form-sucesso" role="status">{sucesso}</p>}

      <div className="rg-admin-pedido-detalhe-grade">
        <section className="rg-admin-pedido-detalhe-itens">
          <h2>Itens do pedido</h2>
          <div className="rg-admin-pedido-detalhe-tabela-wrap"><table><thead><tr><th>Jogo</th><th>Quantidade</th><th>Valor unitário</th><th>Subtotal</th></tr></thead><tbody>{pedido.itens.map((item) => { const jogo = jogos[item.idJogo]; const nome = jogo?.nome || item.nomeJogo; const capa = jogo?.imagem || obterCapaLocal(nome); return <tr key={item.idJogo}><td><div className="rg-admin-pedido-detalhe-jogo">{capa ? <img src={capa} alt={`Capa de ${nome}`} /> : <span aria-hidden="true" /> }<div><strong>{nome}</strong><small>{jogo?.nomePlataforma || 'Plataforma não informada'}</small></div></div></td><td>{item.quantidade}</td><td>{formatarPreco(item.valorUnitario)}</td><td>{formatarPreco(item.subtotal ?? item.valorUnitario * item.quantidade)}</td></tr> })}</tbody></table></div>
        </section>

        <aside className="rg-admin-pedido-detalhe-lateral">
          <section className="rg-admin-pedido-detalhe-card">
            <h2><img src={iconeControle} alt="" aria-hidden="true" />Informações do cliente</h2>
            <dl><div><dt>Nome:</dt><dd>{pedido.nomeCliente || `#${pedido.idUsuario}`}</dd></div><div><dt>E-mail:</dt><dd>{pedido.emailCliente || 'Não informado'}</dd></div></dl>
          </section>
          <section className="rg-admin-pedido-detalhe-card">
            <h2><img src={iconeCamadas} alt="" aria-hidden="true" />Resumo do pedido</h2>
            <dl><div><dt>Subtotal:</dt><dd>{formatarPreco(subtotal)}</dd></div><div><dt>Frete:</dt><dd>{Number(pedido.frete ?? 0) === 0 ? 'Frete grátis' : formatarPreco(pedido.frete)}</dd></div><div className="rg-admin-pedido-detalhe-total"><dt>Total:</dt><dd>{formatarPreco(pedido.total)}</dd></div><div><dt>Situação:</dt><dd><em className={`rg-admin-pedido-detalhe-status rg-admin-pedido-detalhe-status--${classeSituacao(pedido.idSituacao)}`}><i aria-hidden="true" />{situacaoAtual}</em></dd></div><div><dt>Data:</dt><dd>{formatarDataHora(pedido.dataPedido)}</dd></div></dl>
          </section>
        </aside>
      </div>
    </section>
  )
}
