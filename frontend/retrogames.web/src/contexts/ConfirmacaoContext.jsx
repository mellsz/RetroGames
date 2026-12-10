import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const ConfirmacaoContext = createContext(null)

export function ConfirmacaoProvider({ children }) {
  const [pedido, setPedido] = useState(null)
  const resolver = useRef(null)
  const botaoCancelar = useRef(null)

  const confirmar = useCallback((mensagem, opcoes = {}) => new Promise((resolve) => {
    resolver.current?.(false)
    resolver.current = resolve
    setPedido({ mensagem, titulo: opcoes.titulo ?? 'Confirmar ação', confirmarTexto: opcoes.confirmarTexto ?? 'Confirmar', destrutiva: Boolean(opcoes.destrutiva) })
  }), [])

  const concluir = useCallback((resultado) => {
    resolver.current?.(resultado)
    resolver.current = null
    setPedido(null)
  }, [])

  useEffect(() => {
    if (!pedido) return undefined
    botaoCancelar.current?.focus()
    function aoPressionarTecla(evento) {
      if (evento.key === 'Escape') concluir(false)
    }
    window.addEventListener('keydown', aoPressionarTecla)
    return () => window.removeEventListener('keydown', aoPressionarTecla)
  }, [pedido, concluir])

  return (
    <ConfirmacaoContext.Provider value={{ confirmar }}>
      {children}
      {pedido && <div className="rg-confirmacao-fundo" onMouseDown={(evento) => { if (evento.target === evento.currentTarget) concluir(false) }}>
        <section className="rg-confirmacao-dialogo" role="alertdialog" aria-modal="true" aria-labelledby="rg-confirmacao-titulo" aria-describedby="rg-confirmacao-mensagem">
          <div className="rg-confirmacao-conteudo">
            <h2 id="rg-confirmacao-titulo">{pedido.titulo}</h2>
            <div id="rg-confirmacao-mensagem">{pedido.mensagem}</div>
          </div>
          <div className="rg-confirmacao-acoes">
            <button ref={botaoCancelar} type="button" className="rg-confirmacao-cancelar" onClick={() => concluir(false)}>Cancelar</button>
            <button type="button" className={pedido.destrutiva ? 'rg-confirmacao-executar rg-confirmacao-executar--perigo' : 'rg-confirmacao-executar'} onClick={() => concluir(true)}>{pedido.confirmarTexto}</button>
          </div>
        </section>
      </div>}
    </ConfirmacaoContext.Provider>
  )
}

export function useConfirmacao() {
  const contexto = useContext(ConfirmacaoContext)
  if (!contexto) throw new Error('useConfirmacao deve ser usado dentro de ConfirmacaoProvider.')
  return contexto.confirmar
}
