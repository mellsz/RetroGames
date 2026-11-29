import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import fundoHero from '../assets/arcade/background-hero-inicio.png'
import controlePixel from '../assets/arcade/controle-login-pixel.png'
import { obterErrosDosCampos, obterMensagemErro } from '../api/erros'
import { useAutenticacao } from '../contexts/AutenticacaoContext'

function IconeUsuario() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5.5 20c.5-3.3 2.9-5 6.5-5s6 1.7 6.5 5" /></svg>
}

function IconeEmail() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>
}

function IconeSenha() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
}

function IconeOlho({ fechado = false }) {
  return fechado
    ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.8 10.8 0 0 1 12 5c5.2 0 8.5 5 8.5 7s-3.3 7-8.5 7a9.9 9.9 0 0 1-5.7-1.8" /><path d="M5.3 16.8C3.9 15.5 3 13.4 3 12c0-1.2 1.8-4.1 4.9-5.9" /></svg>
    : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.3-7 9-7 9 7 9 7-3.3 7-9 7-9-7-9-7Z" /><circle cx="12" cy="12" r="2.5" /></svg>
}

function MensagemCampo({ mensagem }) {
  return mensagem ? <small className="rg-form-erro">{mensagem}</small> : null
}

export function Autenticacao({ modo }) {
  const navegar = useNavigate()
  const localizacao = useLocation()
  const [parametros] = useSearchParams()
  const { entrar, cadastrar } = useAutenticacao()
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [errosCampos, setErrosCampos] = useState({})
  const [senhaVisivel, setSenhaVisivel] = useState(false)
  const [confirmacaoSenhaVisivel, setConfirmacaoSenhaVisivel] = useState(false)
  const cadastro = modo === 'cadastro'

  function destinoAposAutenticacao(usuario) {
    const voltarPara = parametros.get('voltarPara')
    if (voltarPara?.startsWith('/') && !voltarPara.startsWith('//')) return voltarPara
    return usuario.perfil === 'Administrador' ? '/admin' : '/inicio'
  }

  async function aoEnviar(evento) {
    evento.preventDefault()
    setErro('')
    setErrosCampos({})
    const dados = new FormData(evento.currentTarget)
    const senha = String(dados.get('senha') ?? '')

    if (cadastro && senha !== String(dados.get('confirmacaoSenha') ?? '')) {
      setErrosCampos({ confirmacaoSenha: ['As senhas devem ser iguais.'] })
      return
    }

    setEnviando(true)
    try {
      const usuario = cadastro
        ? await cadastrar({
          nome: String(dados.get('nome') ?? ''),
          email: String(dados.get('email') ?? ''),
          senha,
        })
        : await entrar({ email: String(dados.get('email') ?? ''), senha })
      navegar(destinoAposAutenticacao(usuario), { replace: true })
    } catch (error) {
      setErrosCampos(obterErrosDosCampos(error))
      setErro(obterMensagemErro(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="rg-autenticacao" aria-labelledby="titulo-autenticacao">
      <img className="rg-autenticacao-fundo" src={fundoHero} alt="" aria-hidden="true" />
      <div className="rg-autenticacao-sombra" aria-hidden="true" />
      <div className="rg-autenticacao-cartao">
        <img className="rg-autenticacao-icone" src={controlePixel} alt="" aria-hidden="true" />
        <h1 id="titulo-autenticacao">{cadastro ? 'Criar sua conta' : 'Bem-vindo de volta!'}</h1>
        <p>
          {cadastro
            ? 'Entre para salvar seus favoritos, acompanhar pedidos e muito mais!'
            : 'Faça login para continuar sua jornada no mundo dos games.'}
        </p>

        <form onSubmit={aoEnviar} noValidate>
          {cadastro && (
            <label className="rg-form-campo">
              <span className="rg-form-rotulo">Nome de usuário</span>
              <span className="rg-form-entrada"><IconeUsuario /><input name="nome" autoComplete="name" placeholder="Nome de usuário" /></span>
              <MensagemCampo mensagem={errosCampos.nome?.[0]} />
            </label>
          )}
          <label className="rg-form-campo">
            <span className="rg-form-rotulo">E-mail</span>
            <span className="rg-form-entrada"><IconeEmail /><input name="email" type="email" autoComplete="email" placeholder="E-mail" /></span>
            <MensagemCampo mensagem={errosCampos.email?.[0]} />
          </label>
          <label className="rg-form-campo">
            <span className="rg-form-rotulo">Senha</span>
            <span className="rg-form-entrada rg-form-senha">
              <IconeSenha /><input name="senha" type={senhaVisivel ? 'text' : 'password'} autoComplete={cadastro ? 'new-password' : 'current-password'} placeholder="Senha" />
              <button type="button" onClick={() => setSenhaVisivel((visivel) => !visivel)} aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}><IconeOlho fechado={!senhaVisivel} /></button>
            </span>
            <MensagemCampo mensagem={errosCampos.senha?.[0]} />
          </label>
          {cadastro && (
            <label className="rg-form-campo">
              <span className="rg-form-rotulo">Confirmar senha</span>
              <span className="rg-form-entrada rg-form-senha">
                <IconeSenha /><input name="confirmacaoSenha" type={confirmacaoSenhaVisivel ? 'text' : 'password'} autoComplete="new-password" placeholder="Confirmar senha" />
                <button type="button" onClick={() => setConfirmacaoSenhaVisivel((visivel) => !visivel)} aria-label={confirmacaoSenhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}><IconeOlho fechado={!confirmacaoSenhaVisivel} /></button>
              </span>
              <MensagemCampo mensagem={errosCampos.confirmacaoSenha?.[0]} />
            </label>
          )}

          {!cadastro && (
            <div className="rg-autenticacao-opcoes">
              <label><input type="checkbox" name="lembrar" /> <span>Lembrar de mim</span></label>
              <a href="mailto:suporte@retrogames.local?subject=Recuperação%20de%20senha">Esqueceu sua senha?</a>
            </div>
          )}

          {erro && <p className="rg-form-alerta" role="alert">{erro}</p>}
          <button className="rg-btn-primary rg-autenticacao-enviar" disabled={enviando} type="submit">
            {enviando ? 'Aguarde...' : cadastro ? 'Cadastrar' : 'Entrar'} <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="rg-autenticacao-alternar">
          {cadastro ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}{' '}
          <Link to={cadastro ? '/login' : `/cadastrar${localizacao.search}`}>{cadastro ? 'Fazer login' : 'Cadastre-se'}</Link>
        </p>
      </div>
    </section>
  )
}
