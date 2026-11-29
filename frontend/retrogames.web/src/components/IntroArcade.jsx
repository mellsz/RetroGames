import { useEffect, useState } from 'react'
import logoRetrogames from '../assets/logo-retrogames.png'
import fundoIntro from '../assets/arcade/intro-background.png'
import logoIntro from '../assets/arcade/intro-logo.png'
import personagem from '../assets/arcade/08_personagem.png'
import estrela01 from '../assets/arcade/estrela_01.png'
import estrela02 from '../assets/arcade/estrela_02.png'
import estrela03 from '../assets/arcade/estrela_03.png'
import estrela04 from '../assets/arcade/estrela_04.png'

export function IntroArcade({ aoEntrar }) {
  const [saindo, setSaindo] = useState(false)
  const [deslocamento, setDeslocamento] = useState({ x: 0, y: 0 })

  function tocarSomMoeda() {
    try {
      const ContextoAudio = window.AudioContext || window.webkitAudioContext
      if (!ContextoAudio) return

      const contexto = new ContextoAudio()
      const oscilador = contexto.createOscillator()
      const ganho = contexto.createGain()
      const agora = contexto.currentTime

      oscilador.type = 'square'
      oscilador.frequency.setValueAtTime(880, agora)
      oscilador.frequency.exponentialRampToValueAtTime(1320, agora + 0.08)
      ganho.gain.setValueAtTime(0.0001, agora)
      ganho.gain.exponentialRampToValueAtTime(0.18, agora + 0.01)
      ganho.gain.exponentialRampToValueAtTime(0.0001, agora + 0.18)
      oscilador.connect(ganho)
      ganho.connect(contexto.destination)
      oscilador.start(agora)
      oscilador.stop(agora + 0.18)
      oscilador.addEventListener('ended', () => contexto.close(), { once: true })
    } catch {
      // O navegador pode bloquear o áudio; a transição continua normalmente.
    }
  }

  function iniciarEntrada() {
    if (saindo) return
    tocarSomMoeda()
    setSaindo(true)
    window.setTimeout(() => {
      aoEntrar()
    }, 520)
  }

  useEffect(() => {
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function aoPressionarTecla(evento) {
      if (evento.key === 'Enter' || evento.key === ' ' || evento.key === 'Escape') {
        evento.preventDefault()
        if (saindo) return
        tocarSomMoeda()
        setSaindo(true)
        window.setTimeout(() => {
          aoEntrar()
        }, 520)
      }
    }

    window.addEventListener('keydown', aoPressionarTecla)
    return () => {
      window.removeEventListener('keydown', aoPressionarTecla)
      document.body.style.overflow = overflowAnterior
    }
  }, [saindo, aoEntrar])

  function aoMoverMouse(evento) {
    const x = (evento.clientX / window.innerWidth - 0.5) * 18
    const y = (evento.clientY / window.innerHeight - 0.5) * 12
    setDeslocamento({ x, y })
  }

  return (
    <section
      className={`rg-intro-overlay ${saindo ? 'rg-intro-overlay--saindo' : ''}`}
      aria-label="Abertura arcade RetroGames"
      onMouseMove={aoMoverMouse}
    >
      <div className="rg-intro-crt-fechamento" aria-hidden="true" />
      <div className="rg-intro-moldura">
        <div className="rg-intro-cena" aria-hidden="true">
        <img
          src={fundoIntro}
          alt=""
          className="rg-intro-camada rg-intro-ceu"
          style={{ transform: `translate(${-deslocamento.x * 0.2}px, ${-deslocamento.y * 0.2}px)` }}
        />

        <img src={estrela01} alt="" className="rg-intro-estrela" style={{ top: '14%', left: '12%', animationDelay: '0s' }} />
        <img src={estrela02} alt="" className="rg-intro-estrela" style={{ top: '20%', left: '34%', animationDelay: '0.6s' }} />
        <img src={estrela03} alt="" className="rg-intro-estrela" style={{ top: '11%', left: '58%', animationDelay: '1.1s' }} />
        <img src={estrela04} alt="" className="rg-intro-estrela" style={{ top: '24%', right: '26%', animationDelay: '1.7s' }} />
        <img src={estrela04} alt="" className="rg-intro-cadente" />

        <img
          src={personagem}
          alt=""
          className={`rg-intro-camada rg-intro-personagem ${saindo ? 'rg-intro-personagem--saltando' : ''}`}
            style={{ transform: `translate(${-deslocamento.x * 0.4}px, 0px)` }}
        />

          <div className="rg-intro-scanlines" />
          <div className="rg-intro-varredura" />
          <div className="rg-intro-vinheta" />
        </div>

        <div className="rg-intro-topbar">
          <img src={logoRetrogames} alt="RetroGames" className="rg-intro-marca" />
          <span className="rg-intro-som" aria-label="Som ligado" role="img">
            <span className="rg-intro-som-caixa" />
            <span className="rg-intro-som-ondas">)))</span>
          </span>
        </div>

        <div className="rg-intro-conteudo">
        <p className="rg-intro-sub">ORIGINAL ARCADE EXPERIENCE</p>
          <h1 className="rg-intro-logo">
            <img src={logoIntro} alt="RetroGames" />
          </h1>
        <button type="button" className="rg-intro-coin" onClick={iniciarEntrada}>
          INSERT COIN
        </button>

        <button
          type="button"
          className="rg-intro-start-btn"
          onClick={iniciarEntrada}
        >
          <span aria-hidden="true">▸</span> PRESS START TO CONTINUE <span aria-hidden="true">◂</span>
        </button>

        <div className="rg-intro-badges">
          <span className="rg-intro-badge rg-intro-badge--yellow">PLAYER 01</span>
          <span className="rg-intro-badge rg-intro-badge--cyan">8-BIT MODE</span>
        </div>
          <p className="rg-intro-rodape">CLASSIC GAMES&nbsp;&nbsp;·&nbsp;&nbsp;NEW MEMORIES</p>
        </div>
      </div>
    </section>
  )
}
