import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { jogoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import { formatarPreco } from '../../lib/formato'
import { Carregando, MensagemErro } from '../../components/MensagensEstado'
import { IconeCarrinho } from '../../components/IconesNavbar'
import { obterCapa } from '../../components/CardJogo'
import { useCarrinho } from '../../contexts/CarrinhoContext'

function IconeDetalhe({ tipo }) {
  const propriedades = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }

  const desenhos = {
    midia: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="2.2" /><path d="M12 5.5v2" /></>,
    estado: <><path d="m12 3 2.2 2.1 3-.2.9 2.9 2.6 1.5-1.1 2.8 1.1 2.8-2.6 1.5-.9 2.9-3-.2L12 21l-2.2-2.1-3 .2-.9-2.9-2.6-1.5 1.1-2.8-1.1-2.8 2.6-1.5.9-2.9 3 .2L12 3Z" /><path d="m8.8 12.2 2 2 4.5-4.5" /></>,
    acessorios: <><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" /></>,
  }

  return <svg {...propriedades}>{desenhos[tipo]}</svg>
}

function IconeVoltar() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
}

function CardRelacionado({ jogo, aoAdicionar }) {
  const capa = jogo.imagem || obterCapa(jogo.nome)

  return (
    <article className="rg-detalhe-relacionado-card">
      <Link to={`/jogos/${jogo.id}`} className="rg-detalhe-relacionado-capa" aria-label={`Ver detalhes de ${jogo.nome}`}>
        {capa ? <img src={capa} alt={`Capa de ${jogo.nome}`} loading="lazy" /> : <span className="rg-detalhe-capa-placeholder" aria-hidden="true">◆</span>}
      </Link>
      <div className="rg-detalhe-relacionado-info">
        <Link to={`/jogos/${jogo.id}`} className="rg-detalhe-relacionado-nome">{jogo.nome}</Link>
        <span>{jogo.nomePlataforma} · {jogo.anoLancamento}</span>
        <span>{jogo.descricaoCondicao}</span>
        <strong>{formatarPreco(jogo.preco)}</strong>
      </div>
      <button type="button" className="rg-detalhe-relacionado-acao" aria-label={`Adicionar ${jogo.nome} ao carrinho`} disabled={jogo.estoque <= 0 || jogo.ativo === false} onClick={() => aoAdicionar(jogo)}>
        <IconeCarrinho />
      </button>
    </article>
  )
}

export function DetalheJogo() {
  const { id } = useParams()
  const { adicionar } = useCarrinho()
  const [jogo, setJogo] = useState(null)
  const [relacionados, setRelacionados] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  const [adicionado, setAdicionado] = useState('')
  const [quantidade, setQuantidade] = useState(1)

  useEffect(() => {
    let ativo = true

    async function carregarDetalhe() {
      setCarregando(true)
      setErro(null)
      setAdicionado('')
      setQuantidade(1)

      try {
        const dados = await jogoApi.buscarPorId(id)
        if (!ativo) return

        setJogo(dados)
        setRelacionados([])

        try {
          const mesmoCatalogo = await jogoApi.listar({ pagina: 1, tamanhoPagina: 50, idPlataforma: dados.idPlataforma })
          let candidatos = Array.isArray(mesmoCatalogo?.itens) ? mesmoCatalogo.itens : []
          candidatos = candidatos.filter((item) => item.id !== dados.id && item.ativo !== false)

          if (candidatos.length < 4) {
            const todos = await jogoApi.listar({ pagina: 1, tamanhoPagina: 50 })
            const complementos = (Array.isArray(todos?.itens) ? todos.itens : [])
              .filter((item) => item.id !== dados.id && item.ativo !== false && !candidatos.some((atual) => atual.id === item.id))
            candidatos = [...candidatos, ...complementos]
          }

          if (ativo) setRelacionados(candidatos.slice(0, 4))
        } catch {
          // Os relacionados são complementares; a página principal continua funcional se essa busca falhar.
        }
      } catch (error) {
        if (ativo) {
          setJogo(null)
          setErro(obterMensagemErro(error))
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregarDetalhe()
    return () => {
      ativo = false
    }
  }, [id, tentativa])

  if (carregando) {
    return <Carregando mensagem="Carregando detalhes do jogo..." />
  }

  if (erro || !jogo) {
    return (
      <section className="rg-pagina-enter rg-pagina-detalhe">
        <div className="rg-detalhe-voltar"><Link to="/" className="rg-carrinho-voltar"><IconeVoltar /><span>Voltar ao catálogo</span></Link></div>
        <MensagemErro mensagem={erro ?? 'Jogo não encontrado.'} aoTentarNovamente={() => setTentativa((valor) => valor + 1)} />
      </section>
    )
  }

  const esgotado = jogo.estoque <= 0 || jogo.ativo === false
  const capa = jogo.imagem || obterCapa(jogo.nome)
  const descricao = typeof jogo.descricao === 'string' && jogo.descricao.trim() ? jogo.descricao.trim() : 'Nenhuma descrição cadastrada para este título.'
  const plataformaNormalizada = String(jogo.nomePlataforma ?? '').toLowerCase()
  const usaMidiaCd = plataformaNormalizada.includes('playstation') || plataformaNormalizada.includes('sega saturn')

  function adicionarAoCarrinho() {
    const sucesso = adicionar(jogo, quantidade)
    setAdicionado(sucesso ? 'Jogo adicionado ao carrinho.' : 'Limite de quantidade ou estoque atingido.')
  }

  function adicionarRelacionado(jogoRelacionado) {
    const sucesso = adicionar(jogoRelacionado)
    setAdicionado(sucesso ? 'Jogo relacionado adicionado ao carrinho.' : 'Limite de quantidade ou estoque atingido.')
  }

  return (
    <section className="rg-pagina-enter rg-pagina-detalhe">
      <div className="rg-detalhe-voltar"><Link to="/" className="rg-carrinho-voltar"><IconeVoltar /><span>Voltar ao catálogo</span></Link></div>

      <article className="rg-detalhe-card rg-detalhe-card--prototipo">
        <div className="rg-detalhe-vitrine rg-detalhe-vitrine--prototipo">
          <div className="rg-detalhe-capa-area">
            {capa ? <img className="rg-detalhe-capa-upload" src={capa} alt={`Capa de ${jogo.nome}`} /> : <span className="rg-detalhe-capa-placeholder" aria-hidden="true">◆</span>}
          </div>
        </div>

        <div className="rg-detalhe-conteudo">
          <h1>{jogo.nome}</h1>
          <div className="rg-detalhe-meta">
            <span className="rg-badge-plataforma">{jogo.nomePlataforma}</span>
            <span>Ano {jogo.anoLancamento}</span>
            <span>Condição: {jogo.descricaoCondicao}</span>
          </div>

          {Array.isArray(jogo.generos) && jogo.generos.length > 0 && (
            <div className="rg-detalhe-generos">
              {jogo.generos.map((genero) => <span key={genero.id ?? genero.nome} className="rg-pill-genero">{genero.nome}</span>)}
            </div>
          )}

          <div className="rg-detalhe-preco-linha">
            <strong className="rg-preco">{formatarPreco(jogo.preco)}</strong>
            <span className={esgotado ? 'rg-badge-esgotado' : 'rg-badge-disponivel'}>{esgotado ? 'ESGOTADO' : 'EM ESTOQUE'}</span>
          </div>

          <div className="rg-detalhe-compra">
            <div className="rg-detalhe-quantidade">
              <span>Quantidade</span>
              <div className="rg-detalhe-quantidade-controle">
                <button type="button" onClick={() => setQuantidade((valor) => Math.max(1, valor - 1))} disabled={esgotado || quantidade <= 1} aria-label="Diminuir quantidade">−</button>
                <strong>{quantidade}</strong>
                <button type="button" onClick={() => setQuantidade((valor) => Math.min(10, jogo.estoque, valor + 1))} disabled={esgotado || quantidade >= Math.min(10, jogo.estoque)} aria-label="Aumentar quantidade">+</button>
              </div>
              <p>Subtotal: <strong>{formatarPreco(Number(jogo.preco) * quantidade)}</strong></p>
            </div>
            <button type="button" className="rg-btn-primary" disabled={esgotado} onClick={adicionarAoCarrinho}>
              <IconeCarrinho /> {esgotado ? 'ESGOTADO' : 'ADICIONAR AO CARRINHO'}
            </button>
          </div>

          <div className="rg-detalhe-sobre">
            <h2>Sobre o jogo</h2>
            <p>{descricao}</p>
          </div>

          <div className="rg-detalhe-informacoes">
            <h2>Informações do item</h2>
            <div className="rg-detalhe-informacoes-grid">
              <div><IconeDetalhe tipo="midia" /><span><strong>Mídia</strong><small>{usaMidiaCd ? 'CD original' : 'Cartucho original'}</small></span></div>
              <div><IconeDetalhe tipo="estado" /><span><strong>Ótimo estado</strong><small>Testado e funcionando</small></span></div>
              <div><IconeDetalhe tipo="acessorios" /><span><strong>Acessórios</strong><small>{usaMidiaCd ? 'CD + Caixinha acrílica' : 'Apenas o cartucho'}</small></span></div>
            </div>
          </div>

          {adicionado && <p role="status" className="rg-form-sucesso rg-detalhe-feedback">{adicionado} <Link to="/carrinho">Ver carrinho</Link></p>}
        </div>
      </article>

      {relacionados.length > 0 && (
        <section className="rg-detalhe-relacionados" aria-labelledby="jogos-relacionados-titulo">
          <div className="rg-detalhe-relacionados-titulo">
            <h2 id="jogos-relacionados-titulo">VOCÊ TAMBÉM PODE GOSTAR</h2>
            <span aria-hidden="true" />
          </div>
          <div className="rg-detalhe-relacionados-grid">
            {relacionados.map((item) => <CardRelacionado key={item.id} jogo={item} aoAdicionar={adicionarRelacionado} />)}
          </div>
        </section>
      )}
    </section>
  )
}
