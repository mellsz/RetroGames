import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { mensagemContatoApi } from '../api/servicos'
import { IconeLupa } from '../components/IconesNavbar'
import { useConfirmacao } from '../contexts/ConfirmacaoContext'
import { obterMensagemErro } from '../api/erros'
import iconeCasa from '../assets/admin-icons/home-outline.svg'
import iconeEmail from '../assets/admin-icons/mail-outline.svg'
import iconeLixeira from '../assets/admin-icons/trash-outline.svg'

const FILTROS = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'abertas', rotulo: 'Não respondidas' },
  { id: 'respondidas', rotulo: 'Respondidas' },
]

function formatarDataHora(data) {
  if (!data) return 'Data indisponível'
  const valor = typeof data === 'string' && !data.endsWith('Z') ? `${data}Z` : data
  const resultado = new Date(valor)
  if (Number.isNaN(resultado.getTime())) return 'Data indisponível'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(resultado).replace('.', '')
}

function separarAssunto(mensagem) {
  const resultado = /^\[([^\]]+)\]\s*/.exec(mensagem ?? '')
  return resultado
    ? { assunto: resultado[1], texto: mensagem.slice(resultado[0].length) }
    : { assunto: 'Sem assunto', texto: mensagem ?? '' }
}

export function AdminMensagens() {
  const confirmar = useConfirmacao()
  const [mensagens, setMensagens] = useState([])
  const [filtro, setFiltro] = useState('todas')
  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [acaoEmCurso, setAcaoEmCurso] = useState(null)

  async function carregar() {
    setCarregando(true)
    setErro('')
    try {
      setMensagens(await mensagemContatoApi.listar())
    } catch (error) {
      setErro(obterMensagemErro(error))
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  const mensagensFiltradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR')
    return mensagens.filter((mensagem) => {
      const correspondeStatus = filtro === 'todas'
        || (filtro === 'respondidas' ? mensagem.respondida : !mensagem.respondida)
      const correspondeBusca = !termo
        || `${mensagem.nomeUsuario} ${mensagem.emailUsuario} ${mensagem.mensagem}`.toLocaleLowerCase('pt-BR').includes(termo)
      return correspondeStatus && correspondeBusca
    })
  }, [busca, filtro, mensagens])

  const contagens = {
    todas: mensagens.length,
    abertas: mensagens.filter((mensagem) => !mensagem.respondida).length,
    respondidas: mensagens.filter((mensagem) => mensagem.respondida).length,
  }

  async function alterarStatus(mensagem) {
    const respondida = !mensagem.respondida
    setAcaoEmCurso(mensagem.id)
    setErro('')
    setSucesso('')
    try {
      await mensagemContatoApi.alterarStatus(mensagem.id, respondida)
      setMensagens((atuais) => atuais.map((item) => item.id === mensagem.id ? { ...item, respondida } : item))
      setSucesso(respondida ? 'Mensagem marcada como respondida.' : 'Mensagem marcada como não respondida.')
    } catch (error) {
      setErro(obterMensagemErro(error))
    } finally {
      setAcaoEmCurso(null)
    }
  }

  async function excluir(mensagem) {
    if (!await confirmar(`Excluir a mensagem enviada por ${mensagem.nomeUsuario}?`, { titulo: 'Excluir mensagem', confirmarTexto: 'Excluir mensagem', destrutiva: true })) return
    setAcaoEmCurso(mensagem.id)
    setErro('')
    setSucesso('')
    try {
      await mensagemContatoApi.excluir(mensagem.id)
      setMensagens((atuais) => atuais.filter((item) => item.id !== mensagem.id))
      setSucesso('Mensagem excluída.')
    } catch (error) {
      setErro(obterMensagemErro(error))
    } finally {
      setAcaoEmCurso(null)
    }
  }

  return (
    <section className="rg-admin-mensagens-page rg-pagina-enter">
      <nav className="rg-admin-jogos-breadcrumb" aria-label="Caminho de navegação">
        <Link className="rg-admin-jogos-casa" to="/admin" aria-label="Voltar ao painel administrativo"><img src={iconeCasa} alt="" aria-hidden="true" /></Link>
        <Link className="rg-admin-jogos-breadcrumb-link" to="/admin">Administração</Link>
        <b aria-hidden="true">›</b>
        <strong>Mensagens</strong>
      </nav>

      <header className="rg-admin-mensagens-cabecalho">
        <div>
          <h1>Mensagens de clientes</h1>
          <p>Leia as solicitações enviadas pela loja e acompanhe as respostas.</p>
        </div>
        <span className="rg-admin-mensagens-total"><img src={iconeEmail} alt="" aria-hidden="true" />{mensagens.length} {mensagens.length === 1 ? 'mensagem' : 'mensagens'}</span>
      </header>

      <div className="rg-admin-mensagens-controles">
        <div className="rg-admin-mensagens-filtros" role="group" aria-label="Filtrar mensagens">
          {FILTROS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={filtro === item.id ? 'ativo' : ''}
              aria-pressed={filtro === item.id}
              onClick={() => setFiltro(item.id)}
            >
              {item.rotulo}<span>{contagens[item.id]}</span>
            </button>
          ))}
        </div>
        <label className="rg-admin-mensagens-busca">
          <IconeLupa />
          <input value={busca} onChange={(evento) => setBusca(evento.target.value)} placeholder="Buscar por cliente ou mensagem..." />
        </label>
      </div>

      {erro && <p className="rg-form-alerta" role="alert">{erro}</p>}
      {sucesso && <p className="rg-form-sucesso" role="status">{sucesso}</p>}
      {carregando && <p className="rg-admin-jogos-estado" role="status">Carregando mensagens...</p>}
      {!carregando && !erro && mensagens.length === 0 && (
        <div className="rg-admin-mensagens-vazio">
          <span><img src={iconeEmail} alt="" aria-hidden="true" /></span>
          <h2>Nenhuma mensagem recebida</h2>
          <p>As mensagens enviadas pelos clientes aparecerão aqui.</p>
        </div>
      )}
      {!carregando && !erro && mensagens.length > 0 && mensagensFiltradas.length === 0 && (
        <p className="rg-admin-jogos-estado">Nenhuma mensagem corresponde à busca e ao filtro selecionados.</p>
      )}
      {!carregando && mensagensFiltradas.length > 0 && (
        <div className="rg-admin-mensagens-lista" aria-live="polite">
          {mensagensFiltradas.map((mensagem) => {
            const { assunto, texto } = separarAssunto(mensagem.mensagem)
            const ocupada = acaoEmCurso === mensagem.id
            return (
              <article className={`rg-admin-mensagem${mensagem.respondida ? ' rg-admin-mensagem--respondida' : ''}`} key={mensagem.id}>
                <header className="rg-admin-mensagem-cabecalho">
                  <div className="rg-admin-mensagem-remetente">
                    <span className="rg-admin-mensagem-icone"><img src={iconeEmail} alt="" aria-hidden="true" /></span>
                    <div>
                      <h2>{mensagem.nomeUsuario}</h2>
                      <a href={`mailto:${mensagem.emailUsuario}`}>{mensagem.emailUsuario}</a>
                    </div>
                  </div>
                  <div className="rg-admin-mensagem-meta">
                    <time dateTime={mensagem.dataEnvio}>{formatarDataHora(mensagem.dataEnvio)}</time>
                    <span className={`rg-admin-mensagem-status${mensagem.respondida ? ' rg-admin-mensagem-status--respondida' : ''}`}>
                      <i aria-hidden="true" />{mensagem.respondida ? 'Respondida' : 'Não respondida'}
                    </span>
                  </div>
                </header>
                <div className="rg-admin-mensagem-conteudo">
                  <span className="rg-admin-mensagem-assunto">{assunto}</span>
                  <p>{texto}</p>
                </div>
                <footer className="rg-admin-mensagem-acoes">
                  <button type="button" className="rg-admin-mensagem-alterar" disabled={ocupada} onClick={() => alterarStatus(mensagem)}>
                    {mensagem.respondida ? 'Marcar como não respondida' : 'Marcar como respondida'}
                  </button>
                  <button type="button" className="rg-admin-mensagem-excluir" disabled={ocupada} onClick={() => excluir(mensagem)}>
                    <img src={iconeLixeira} alt="" aria-hidden="true" />Excluir mensagem
                  </button>
                </footer>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
