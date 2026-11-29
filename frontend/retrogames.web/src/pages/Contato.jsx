import { useState } from 'react'
import { Link } from 'react-router-dom'
import { mensagemContatoApi } from '../api/servicos'
import { obterErrosDosCampos, obterMensagemErro } from '../api/erros'
import { useAutenticacao } from '../contexts/AutenticacaoContext'
import imagemHero from '../assets/contato/contato-hero.png'
import imagemDuvidas from '../assets/contato/contato-duvidas.png'

function IconeEmail() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
}

function IconeWhatsapp() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.3a8.2 8.2 0 0 1-12.1 7.2L4 20l1.5-4A8.2 8.2 0 1 1 20.2 11.3Z" /><path d="M9.1 8.8c.2-.4.4-.4.7-.4h.4c.2 0 .4.1.5.4l.6 1.4c.1.2.1.4-.1.6l-.5.5c.5 1 1.3 1.8 2.3 2.3l.5-.5c.2-.2.4-.2.6-.1l1.4.6c.2.1.4.3.4.5v.4c0 .3-.1.5-.4.7-.4.2-1 .3-1.6.1-2.1-.7-3.8-2.4-4.5-4.5-.2-.6-.1-1.2.1-1.6Z" /></svg>
}

function IconeRaio() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m13.2 2-8 11h5.9L10.2 22l8.6-12h-6.2L13.2 2Z" /></svg>
}

function IconeCaixa() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.4v9.2L12 21l-8-4.4V7.4L12 3Z" /><path d="m4.4 7.5 7.6 4.2 7.6-4.2M12 11.7V21" /></svg>
}

function IconeCartao() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M7 14h4" /></svg>
}

function IconeEntrega() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3zM14 10h3l4 4v2h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /><path d="M14 14h7" /></svg>
}

function IconeTroca() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h13l-3-3M20 17H7l3 3M17 7l3 3M7 17l-3-3" /></svg>
}

function IconeCopiar() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="11" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" /></svg>
}

function IconeEnviar() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 4 18 8-18 8 3-8-3-8Z" /><path d="M6 12h15" /></svg>
}

function IconeSeta() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" /></svg>
}

const PERGUNTAS_CONTATO = [
  {
    pergunta: 'Estado de conservação dos jogos',
    resposta: 'A condição de cada item é informada na página de detalhes, junto com as outras informações do produto.',
    Icone: IconeCaixa,
  },
  {
    pergunta: 'Disponibilidade de títulos',
    resposta: 'Os cards do catálogo mostram o status de cada jogo. Também é possível conferir a disponibilidade na página de detalhes do título.',
    Icone: IconeCartao,
  },
  {
    pergunta: 'Envio e prazos de entrega',
    resposta: 'O frete grátis vale para compras acima de R$ 200. As condições e o prazo de entrega aparecem durante a finalização do pedido.',
    Icone: IconeEntrega,
  },
  {
    pergunta: 'Trocas e devoluções',
    resposta: 'Se precisar de ajuda com um pedido, envie uma mensagem pelo formulário. Nossa equipe orientará você sobre os próximos passos.',
    Icone: IconeTroca,
  },
]

const ASSUNTOS_CONTATO = [
  'Dúvida sobre um jogo',
  'Pedido e entrega',
  'Disponibilidade de título',
  'Outro assunto',
]

export function Contato() {
  const { usuario, estaAutenticado } = useAutenticacao()
  const [perguntasAbertas, setPerguntasAbertas] = useState({})
  const [assunto, setAssunto] = useState('Dúvida sobre um jogo')
  const [mensagem, setMensagem] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  async function enviarMensagem(evento) {
    evento.preventDefault()
    setErro('')
    setSucesso('')
    setEnviando(true)

    try {
      // O endpoint atual recebe apenas o texto da mensagem. O assunto fica
      // disponível para orientar o visitante, sem alterar o contrato da API.
      const mensagemComAssunto = assunto ? `[${assunto}] ${mensagem}` : mensagem
      await mensagemContatoApi.enviar({ mensagem: mensagemComAssunto })
      setMensagem('')
      setSucesso('Mensagem recebida! Nossa equipe responderá pelo e-mail da sua conta.')
    } catch (error) {
      const erros = obterErrosDosCampos(error)
      setErro(erros.mensagem?.[0] ?? obterMensagemErro(error))
    } finally {
      setEnviando(false)
    }
  }

  function alternarPergunta(pergunta) {
    setPerguntasAbertas((atuais) => ({ ...atuais, [pergunta]: !atuais[pergunta] }))
  }

  function selecionarAssunto(evento, novoAssunto) {
    setAssunto(novoAssunto)
    evento.currentTarget.closest('details')?.removeAttribute('open')
  }

  return (
    <section className="rg-contato rg-pagina-enter" aria-labelledby="contato-titulo">
      <section className="rg-contato-hero">
        <div className="rg-contato-hero-conteudo">
          <p className="rg-contato-etiqueta">Atendimento ao jogador</p>
          <h1 id="contato-titulo">Contato</h1>
          <p className="rg-contato-hero-texto">Estamos aqui para ajudar! Tire suas dúvidas, solicite informações sobre jogos, conservação dos itens ou disponibilidade no catálogo.</p>
          <a className="rg-contato-cta rg-btn-primary" href="#contato-formulario">Fale com a gente <IconeEmail /></a>
        </div>
        <figure className="rg-contato-imagem rg-contato-imagem--hero">
          <img src={imagemHero} alt="Televisão retrô exibindo um envelope em uma sala de jogos" />
        </figure>
      </section>

      <section className="rg-contato-secao rg-contato-canais" aria-labelledby="contato-canais-titulo">
        <h2 id="contato-canais-titulo" className="rg-contato-secao-titulo">Canais de atendimento</h2>
        <div className="rg-contato-canais-grade">
          <article className="rg-contato-canal rg-contato-canal--email">
            <span className="rg-contato-canal-icone"><IconeEmail /></span>
            <div><h3>E-mail de suporte</h3><p>Dúvidas, pedidos e outras solicitações.</p></div>
            <button type="button" className="rg-contato-email" onClick={() => navigator.clipboard?.writeText('atendimento@retrogames.local')}>
              <span>atendimento@retrogames.local</span><IconeCopiar />
            </button>
          </article>
          <article className="rg-contato-canal">
            <span className="rg-contato-canal-icone"><IconeWhatsapp /></span>
            <div><h3>Horário de atendimento</h3><p>Segunda a sexta, das 9h às 18h.</p></div>
          </article>
          <article className="rg-contato-canal">
            <span className="rg-contato-canal-icone"><IconeRaio /></span>
            <div><h3>Tempo de resposta</h3><p>Respondemos em até 1 dia útil.</p></div>
          </article>
        </div>
      </section>

      <section className="rg-contato-secao rg-contato-duvidas" aria-labelledby="contato-duvidas-titulo">
        <figure className="rg-contato-imagem rg-contato-imagem--duvidas">
          <img src={imagemDuvidas} alt="Arcade RetroGames com tela de jogo clássico" />
        </figure>
        <div className="rg-contato-duvidas-conteudo">
          <p className="rg-contato-etiqueta">Podemos ajudar com</p>
          <h2 id="contato-duvidas-titulo">Principais dúvidas</h2>
          <div className="rg-contato-faq-lista">
            {PERGUNTAS_CONTATO.map(({ pergunta, resposta, Icone }, indice) => {
              const aberta = Boolean(perguntasAbertas[pergunta])
              const idPergunta = `contato-faq-pergunta-${indice}`
              const idResposta = `contato-faq-resposta-${indice}`

              return (
                <article className={`rg-contato-faq-item${aberta ? ' rg-contato-faq-item--aberto' : ''}`} key={pergunta}>
                  <button type="button" id={idPergunta} className="rg-contato-faq-pergunta" aria-expanded={aberta} aria-controls={idResposta} onClick={() => alternarPergunta(pergunta)}>
                    <span className="rg-contato-faq-icone"><Icone /></span>
                    <span>{pergunta}</span>
                    <IconeSeta />
                  </button>
                  <div id={idResposta} className="rg-contato-faq-resposta" role="region" aria-labelledby={idPergunta} aria-hidden={!aberta}><p>{resposta}</p></div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id="contato-formulario" className="rg-contato-secao rg-contato-mensagem" aria-labelledby="contato-mensagem-titulo">
        <div className="rg-contato-mensagem-intro">
          <p className="rg-contato-etiqueta">Prefere escrever?</p>
          <h2 id="contato-mensagem-titulo">Envie uma mensagem</h2>
          <p>Preencha o formulário ao lado e retornaremos o mais breve possível.</p>
        </div>
        <div className="rg-contato-formulario">
          {estaAutenticado ? (
            <form onSubmit={enviarMensagem} noValidate>
              <div className="rg-contato-form-grid">
                <label><span>Nome</span><input type="text" value={usuario?.nome ?? ''} readOnly /></label>
                <label><span>E-mail</span><input type="email" value={usuario?.email ?? ''} readOnly /></label>
              </div>
              <label>
                <span>Assunto</span>
                <details className="rg-seletor-personalizado rg-contato-assunto">
                  <summary id="contato-assunto" aria-label="Selecionar assunto">
                    <span>{assunto}</span>
                    <span className="rg-seletor-seta" aria-hidden="true" />
                  </summary>
                  <div className="rg-seletor-opcoes" role="listbox" aria-label="Assuntos">
                    {ASSUNTOS_CONTATO.map((opcao) => (
                      <button key={opcao} type="button" role="option" aria-selected={assunto === opcao} onClick={(evento) => selecionarAssunto(evento, opcao)}>{opcao}</button>
                    ))}
                  </div>
                </details>
              </label>
              <label><span>Mensagem</span><textarea value={mensagem} onChange={(evento) => setMensagem(evento.target.value)} rows="4" placeholder="Descreva sua dúvida ou solicitação..." required /></label>
              {erro && <p className="rg-form-alerta" role="alert">{erro}</p>}
              {sucesso && <p className="rg-form-sucesso" role="status">{sucesso}</p>}
              <button type="submit" className="rg-contato-enviar" disabled={enviando}><IconeEnviar /> {enviando ? 'Enviando...' : 'Enviar mensagem'}</button>
            </form>
          ) : (
            <div className="rg-contato-login">
              <p>Faça login para enviar uma mensagem para nossa equipe.</p>
              <Link className="rg-contato-enviar" to="/login?voltarPara=%2Fcontato">Fazer login <IconeSeta /></Link>
            </div>
          )}
        </div>
      </section>
    </section>
  )
}
