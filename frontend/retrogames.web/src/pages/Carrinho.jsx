import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { jogoApi, pedidoApi } from '../api/servicos'
import { obterMensagemErro } from '../api/erros'
import { useCarrinho } from '../contexts/CarrinhoContext'
import { useAutenticacao } from '../contexts/AutenticacaoContext'
import { formatarPreco } from '../lib/formato'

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

function IconeTag() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 5 8.7-.2L20 12l-7.7 7.7L4 11.4V5Z" /><circle cx="8.5" cy="8.5" r="1.1" /></svg>
}

function IconeLixeira() {
  return <svg viewBox="0 0 512 512" aria-hidden="true"><path d="m112 112 20 320c.95 18.49 14.4 32 32 32h184c17.67 0 30.87-13.51 32-32l20-320M80 112h352M192 112V72a23.93 23.93 0 0 1 24-24h80a23.93 23.93 0 0 1 24 24v40M256 176v224M184 176l8 224M328 176l-8 224" /></svg>
}

function IconeEscudo() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 19 6v5c0 4.6-2.8 7.8-7 10-4.2-2.2-7-5.4-7-10V6l7-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></svg>
}

function IconeControle() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 8h9a4 4 0 0 1 3.8 5.2l-1.1 3.5a2 2 0 0 1-3.5.5l-1.2-1.7h-5l-1.2 1.7a2 2 0 0 1-3.5-.5l-1.1-3.5A4 4 0 0 1 7.5 8Z" /><path d="M8 11v4m-2-2h4m7-1h.1m2 2h.1" /></svg>
}

function IconeCartao() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18m3 0H3" /></svg>
}

function IconeVoltar() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
}

function IconeUsuario() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20c.6-3.6 2.8-5.4 6.5-5.4s5.9 1.8 6.5 5.4" /></svg>
}

function IconeCarrinhoResumo() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 4h2l1.7 10.1a2 2 0 0 0 2 1.7h8.6a2 2 0 0 0 1.9-1.5L21 7H6.2" /><circle cx="9.5" cy="19.2" r="1.2" /><circle cx="17.5" cy="19.2" r="1.2" /></svg>
}

function IconeCheck() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
}

function IconeCadeado() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="10" width="13" height="10" rx="1.8" /><path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10" /></svg>
}

function IconeInformacao() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 10.5v5m0-8h.01" /></svg>
}

function useDetalhesCarrinho(itens) {
  const [jogos, setJogos] = useState({})
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const ids = itens.map((item) => item.idJogo).join(',')

  useEffect(() => {
    let ativo = true
    const idsParaBuscar = ids ? ids.split(',').map(Number) : []
    setCarregando(true)
    setErro('')
    Promise.allSettled(idsParaBuscar.map((idJogo) => jogoApi.buscarPorId(idJogo)))
      .then((resultados) => {
        if (!ativo) return
        const mapa = {}
        resultados.forEach((resultado, indice) => {
          if (resultado.status === 'fulfilled') mapa[idsParaBuscar[indice]] = resultado.value
        })
        setJogos(mapa)
        if (resultados.some((resultado) => resultado.status === 'rejected')) setErro('Alguns jogos não estão mais disponíveis. Remova-os antes de finalizar.')
      })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [ids])
  return { jogos, carregando, erro }
}

export function Carrinho() {
  const { itens, alterarQuantidade, remover } = useCarrinho()
  const { estaAutenticado } = useAutenticacao()
  const { jogos, carregando, erro } = useDetalhesCarrinho(itens)
  const [cupom, setCupom] = useState('')
  const [mensagemCupom, setMensagemCupom] = useState('')
  const total = itens.reduce((soma, item) => soma + (jogos[item.idJogo]?.preco ?? 0) * item.quantidade, 0)
  const frete = total < 200 ? 8 : 0
  const freteGratis = frete === 0
  const totalComFrete = total + frete
  const haProblema = itens.some((item) => !jogos[item.idJogo] || jogos[item.idJogo].estoque < item.quantidade)
  const totalItens = itens.reduce((soma, item) => soma + item.quantidade, 0)
  const destinoFinalizacao = estaAutenticado
    ? '/finalizar-pedido'
    : `/login?voltarPara=${encodeURIComponent('/finalizar-pedido')}`

  function aplicarCupom(evento) {
    evento.preventDefault()
    setMensagemCupom(cupom.trim() ? 'Cupom será conferido na finalização.' : 'Digite um cupom para aplicar.')
  }

  return <section className="rg-compras rg-carrinho rg-pagina-enter">
    <header className="rg-carrinho-cabecalho">
      <Link to="/" className="rg-carrinho-voltar"><IconeVoltar /><span>Continuar comprando</span></Link>
      <p className="rg-admin-etiqueta">Sua seleção</p>
      <h1>Carrinho de compras</h1>
    </header>
    {carregando ? <p className="rg-carrinho-estado">Carregando preços e estoque...</p> : itens.length === 0 ? <div className="rg-compras-vazio rg-carrinho-vazio">
      <div className="rg-carrinho-vazio-icone" aria-hidden="true"><IconeCarrinhoResumo /></div>
      <div className="rg-carrinho-vazio-conteudo">
        <span className="rg-carrinho-vazio-etiqueta">SELEÇÃO VAZIA</span>
        <h2>Seu carrinho está esperando por você</h2>
        <p>Explore o catálogo e adicione seus próximos clássicos à coleção.</p>
        <Link className="rg-btn-primary" to="/">Explorar catálogo<span className="rg-carrinho-vazio-seta" aria-hidden="true">→</span></Link>
      </div>
    </div> : <div className="rg-carrinho-grade">
      <div className="rg-carrinho-lista">
        {erro && <p className="rg-form-alerta" role="alert">{erro}</p>}
        {itens.map((item) => {
          const jogo = jogos[item.idJogo]
          const maximo = Math.min(10, jogo?.estoque ?? 0)
          const capa = jogo?.imagem || obterCapaLocal(jogo?.nome)
          const indisponivel = !jogo || maximo < item.quantidade
          return <article className="rg-carrinho-item" key={item.idJogo}>
            <div className="rg-carrinho-capa">{capa ? <img src={capa} alt={`Capa de ${jogo?.nome ?? 'jogo'}`} /> : <span aria-hidden="true"><IconeControle /></span>}</div>
            <div className="rg-carrinho-item-info">
              <h2>{jogo?.nome ?? `Jogo #${item.idJogo} indisponível`}</h2>
              <p className="rg-carrinho-plataforma"><IconeControle /> {jogo?.nomePlataforma || 'Plataforma não informada'}</p>
              <p>Condição: {jogo?.descricaoCondicao || 'Não informada'}</p>
              <span className={`rg-carrinho-estoque ${indisponivel ? 'rg-carrinho-estoque--alerta' : ''}`}><i aria-hidden="true" />{!jogo ? 'Indisponível' : indisponivel ? `Últimas unidades (${maximo})` : 'Em estoque'}</span>
            </div>
            <div className="rg-carrinho-item-preco"><span>Preço unitário</span><strong>{jogo ? formatarPreco(jogo.preco) : 'Indisponível'}</strong></div>
            <div className="rg-carrinho-item-quantidade"><span>Quantidade</span><div className="rg-carrinho-stepper"><button type="button" aria-label={`Diminuir quantidade de ${jogo?.nome ?? 'jogo'}`} disabled={item.quantidade <= 1} onClick={() => alterarQuantidade(item.idJogo, item.quantidade - 1)}>−</button><strong>{item.quantidade}</strong><button type="button" aria-label={`Aumentar quantidade de ${jogo?.nome ?? 'jogo'}`} disabled={item.quantidade >= maximo || item.quantidade >= 10} onClick={() => alterarQuantidade(item.idJogo, Math.min(item.quantidade + 1, maximo, 10))}>+</button></div></div>
            <button className="rg-carrinho-remover" type="button" onClick={() => remover(item.idJogo)}><IconeLixeira /> <span>Remover</span></button>
            {indisponivel && <small className="rg-carrinho-item-alerta" role="alert">Estoque atual: {maximo}</small>}
          </article>
        })}
      </div>
      <aside className="rg-carrinho-coluna-lateral">
        <div className="rg-compras-resumo rg-carrinho-resumo">
          <h2>Resumo do pedido</h2>
          <div><span>Subtotal ({totalItens} {totalItens === 1 ? 'item' : 'itens'})</span><strong>{formatarPreco(total)}</strong></div>
          <div><span>Frete</span><strong className={freteGratis ? 'rg-carrinho-frete' : 'rg-carrinho-frete--normal'}>{freteGratis ? 'Frete grátis' : formatarPreco(frete)}</strong></div>
          <form className="rg-carrinho-cupom" onSubmit={aplicarCupom}><div className="rg-carrinho-cupom-input"><label htmlFor="cupom-carrinho"><IconeTag /><span className="visually-hidden">Cupom de desconto</span></label><input id="cupom-carrinho" value={cupom} onChange={(evento) => setCupom(evento.target.value)} placeholder="Cupom de desconto" /></div><button type="submit">Aplicar</button></form>
          {mensagemCupom && <small className="rg-carrinho-cupom-mensagem" role="status">{mensagemCupom}</small>}
          <div className="rg-compras-total"><span>Total</span><strong>{formatarPreco(totalComFrete)}</strong></div>
          <Link className={`rg-btn-primary rg-carrinho-finalizar ${haProblema ? 'rg-compras-desabilitado' : ''}`} aria-disabled={haProblema} to={haProblema ? '/carrinho' : destinoFinalizacao}>Finalizar compra</Link>
          {!estaAutenticado && !haProblema && <p className="rg-carrinho-login-aviso">Você será direcionado ao login para confirmar.</p>}
          <Link className="rg-carrinho-continuar" to="/">Continuar comprando</Link>
        </div>
        <div className="rg-carrinho-beneficios">
          <div><IconeEscudo /><p><strong>Compra segura</strong><span>Seus dados protegidos com criptografia.</span></p></div>
          <div><IconeControle /><p><strong>Clássicos testados</strong><span>Jogos conferidos e em ótimo estado.</span></p></div>
          <div><IconeCartao /><p><strong>Pagamento protegido</strong><span>Pague com segurança e tranquilidade.</span></p></div>
        </div>
      </aside>
    </div>}
  </section>
}

export function FinalizarPedido() {
  const navigate = useNavigate()
  const { itens, limpar } = useCarrinho()
  const { usuario } = useAutenticacao()
  const { jogos, carregando, erro: erroDetalhes } = useDetalhesCarrinho(itens)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const valido = itens.length > 0 && itens.every((item) => jogos[item.idJogo]?.estoque >= item.quantidade)
  const total = itens.reduce((soma, item) => soma + (jogos[item.idJogo]?.preco ?? 0) * item.quantidade, 0)
  const frete = total < 200 ? 8 : 0
  const totalComFrete = total + frete

  async function confirmar() {
    if (!valido || enviando) return
    setEnviando(true); setErro('')
    try {
      const pedido = await pedidoApi.criar(itens)
      limpar()
      navigate(`/meus-pedidos?confirmado=${pedido.id}`, { replace: true })
    } catch (error) {
      setErro(obterMensagemErro(error))
    } finally { setEnviando(false) }
  }

  return <section className="rg-compras rg-finalizacao rg-pagina-enter">
    <div className="rg-finalizacao-cabecalho">
      <div>
        <Link className="rg-carrinho-voltar" to="/carrinho"><IconeVoltar /><span>Voltar ao carrinho</span></Link>
        <p className="rg-admin-etiqueta">Revisão</p>
        <h1>Finalizar pedido</h1>
      </div>
      <div className="rg-finalizacao-progresso" aria-label="Etapas da compra">
        <div className="rg-finalizacao-etapa rg-finalizacao-etapa--concluida"><span><IconeCheck /></span><strong>Carrinho</strong></div>
        <i className="rg-finalizacao-conector rg-finalizacao-conector--ativo" aria-hidden="true" />
        <div className="rg-finalizacao-etapa rg-finalizacao-etapa--atual"><span><IconeControle /></span><strong>Revisão</strong></div>
        <i className="rg-finalizacao-conector" aria-hidden="true" />
        <div className="rg-finalizacao-etapa"><span><IconeCadeado /></span><strong>Confirmação</strong></div>
      </div>
    </div>

    {carregando ? <p className="rg-carrinho-estado">Conferindo jogos e estoque...</p> : <div className="rg-finalizacao-layout">
      <div className="rg-finalizacao-principal">
        <section className="rg-finalizacao-usuario" aria-label="Conta do cliente">
          <span className="rg-finalizacao-icone rg-finalizacao-icone--usuario"><IconeUsuario /></span>
          <div><small>Comprando como</small><strong>{usuario?.nome || 'Cliente'}</strong><span>{usuario?.email}</span></div>
        </section>

        <section className="rg-finalizacao-itens" aria-labelledby="finalizacao-itens-titulo">
          <header><IconeControle /><h2 id="finalizacao-itens-titulo">Itens do pedido</h2></header>
          {erroDetalhes && <p className="rg-form-alerta" role="alert">{erroDetalhes}</p>}
          {itens.length === 0 && <p className="rg-finalizacao-vazio">Seu carrinho está vazio. Volte ao carrinho para escolher seus jogos.</p>}
          {itens.length > 0 && <div className="rg-finalizacao-tabela-cabecalho" aria-hidden="true"><span>Produto</span><span>Qtd.</span><span>Preço unitário</span><span>Subtotal</span></div>}
          <div className="rg-finalizacao-lista">
            {itens.map((item) => {
              const jogo = jogos[item.idJogo]
              const capa = jogo?.imagem || obterCapaLocal(jogo?.nome)
              const unitario = jogo?.preco ?? 0
              return <article className="rg-finalizacao-item" key={item.idJogo}>
                <div className="rg-finalizacao-capa">{capa ? <img src={capa} alt={`Capa de ${jogo?.nome ?? 'jogo'}`} /> : <IconeControle />}</div>
                <div className="rg-finalizacao-item-info"><strong>{jogo?.nome ?? `Jogo #${item.idJogo} indisponível`}</strong><span>{jogo?.nomePlataforma || 'Plataforma não informada'}{jogo?.nomeGenero ? ` · ${jogo.nomeGenero}` : ''}</span></div>
                <span className="rg-finalizacao-quantidade">{item.quantidade} ×</span>
                <strong className="rg-finalizacao-unitario">{formatarPreco(unitario)}</strong>
                <strong className="rg-finalizacao-subtotal">{formatarPreco(unitario * item.quantidade)}</strong>
              </article>
            })}
          </div>
        </section>
      </div>

      <aside className="rg-finalizacao-lateral">
        <section className="rg-finalizacao-resumo" aria-labelledby="finalizacao-resumo-titulo">
          <header><IconeCarrinhoResumo /><h2 id="finalizacao-resumo-titulo">Resumo da compra</h2></header>
          <div className="rg-finalizacao-resumo-linha"><span>Subtotal</span><strong>{formatarPreco(total)}</strong></div>
          <div className="rg-finalizacao-resumo-linha"><span>Frete</span><strong className={frete === 0 ? 'rg-finalizacao-frete-gratis' : ''}>{frete === 0 ? 'Frete grátis' : formatarPreco(frete)}</strong></div>
          <div className="rg-finalizacao-total"><span>Total</span><strong>{formatarPreco(totalComFrete)}</strong></div>
          <p className="rg-finalizacao-nota"><IconeInformacao />O valor final será validado pela loja conforme os preços atuais e a disponibilidade em estoque.</p>
          {erro && <p className="rg-form-alerta" role="alert">{erro}</p>}
          <button className="rg-btn-primary rg-finalizacao-confirmar" type="button" onClick={confirmar} disabled={!valido || enviando}>{enviando ? 'Finalizando...' : 'Confirmar pedido'}</button>
          <Link className="rg-finalizacao-voltar-carrinho" to="/carrinho">Voltar ao carrinho</Link>
          <p className="rg-finalizacao-acompanhamento">Após a confirmação, você poderá acompanhar o pedido em <Link to="/meus-pedidos">Meus pedidos</Link>.</p>
        </section>
      </aside>
    </div>}
  </section>
}
