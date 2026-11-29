import { Link } from 'react-router-dom'
import imagemHero from '../assets/sobre/sobre-hero.png'
import imagemHistoria from '../assets/sobre/sobre-historia.png'
import imagemAnos80 from '../assets/sobre/sobre-anos-80.png'
import imagemAnos90 from '../assets/sobre/sobre-anos-90.png'
import imagemAnos2000 from '../assets/sobre/sobre-anos-2000.png'
import iconeControleCatalogo from '../assets/admin-icons/game-controller-outline.svg'

function IconeComunidade() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.4" /><path d="M3.8 19c.4-3.3 2.2-5 5.2-5s4.8 1.7 5.2 5M14.2 14.8c2.8-.5 4.8.9 5.4 3.5" /></svg>
}

function IconeAcessibilidade() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" /></svg>
}

function IconeAcademico() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 9 9-5 9 5-9 5-9-5Z" /><path d="M6 11.2V16c2.9 2.1 9.1 2.1 12 0v-4.8M21 10v6" /></svg>
}

function IconeSeta() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
}

const eras = [
  { titulo: 'Anos 80', texto: 'O início de grandes franquias que até hoje são referência.', imagem: imagemAnos80 },
  { titulo: 'Anos 90', texto: 'A era de ouro, com clássicos que marcaram gerações.', imagem: imagemAnos90 },
  { titulo: 'Anos 2000', texto: 'Novas tecnologias, novas experiências e grandes evoluções.', imagem: imagemAnos2000 },
]

export function Sobre() {
  return (
    <section className="rg-sobre rg-pagina-enter">
      <section className="rg-sobre-hero" aria-labelledby="sobre-titulo">
        <div className="rg-sobre-hero-conteudo">
          <p className="rg-sobre-etiqueta">Sobre a loja</p>
          <h1 id="sobre-titulo">Jogos que atravessam gerações</h1>
          <p>A RetroGames é uma loja especializada em jogos retrô usados, dedicada a preservar títulos clássicos de consoles que marcaram gerações. Cada item cadastrado traz plataforma, gêneros, ano de lançamento e condição real de conservação.</p>
          <p>Mais do que uma loja, somos apaixonados por jogos que fizeram história e acreditamos na importância de manter viva a cultura gamer retrô.</p>
          <Link to="/contato" className="rg-sobre-botao rg-btn-primary"><img className="rg-sobre-botao-icone" src={iconeControleCatalogo} alt="" aria-hidden="true" /> Entre em contato <IconeSeta /></Link>
        </div>
        <figure className="rg-sobre-imagem rg-sobre-imagem--hero"><img src={imagemHero} alt="Televisão retrô com um jogo clássico e controles" /></figure>
      </section>

      <section className="rg-sobre-historia" aria-labelledby="sobre-historia-titulo">
        <figure className="rg-sobre-imagem rg-sobre-imagem--historia"><img src={imagemHistoria} alt="Cartuchos e consoles retrô" /></figure>
        <div>
          <p className="rg-sobre-etiqueta">O projeto</p>
          <h2 id="sobre-historia-titulo">Nossa história</h2>
          <p>A RetroGames surgiu como um projeto acadêmico, unindo a paixão por jogos clássicos com o interesse em tecnologia e desenvolvimento web.</p>
          <p>O objetivo é criar uma experiência completa de catálogo e compra de jogos retrô, simulando o funcionamento de uma loja real, com foco em usabilidade, organização e fidelidade ao universo gamer.</p>
        </div>
      </section>

      <section className="rg-sobre-eras" aria-labelledby="sobre-eras-titulo">
        <div className="rg-sobre-secao-cabecalho">
          <p className="rg-sobre-etiqueta">Clássicos sempre atuais</p>
          <h2 id="sobre-eras-titulo">Uma paixão que não tem idade</h2>
          <p>De consoles icônicos a jogos inesquecíveis, celebramos diferentes eras que moldaram a história dos videogames.</p>
        </div>
        <div className="rg-sobre-eras-grade">
          {eras.map((era) => (
            <article className="rg-sobre-era" key={era.titulo}>
              <div className="rg-sobre-era-imagem"><img src={era.imagem} alt={`Console retrô dos ${era.titulo}`} /></div>
              <div><h3>{era.titulo}</h3><p>{era.texto}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="rg-sobre-proposito" aria-labelledby="sobre-proposito-titulo">
        <div className="rg-sobre-secao-cabecalho">
          <p className="rg-sobre-etiqueta">O que nos move</p>
          <h2 id="sobre-proposito-titulo">Nosso propósito</h2>
          <p>Preservar a nostalgia, facilitar o acesso a jogos clássicos e proporcionar a redescoberta de títulos que continuam sendo incríveis, mesmo depois de tantos anos.</p>
        </div>
        <div className="rg-sobre-valores">
          <article><span><img className="rg-sobre-valor-icone" src={iconeControleCatalogo} alt="" aria-hidden="true" /></span><div><h3>Preservação</h3><p>Manter viva a história dos games e de seus títulos icônicos.</p></div></article>
          <article><span><IconeComunidade /></span><div><h3>Comunidade</h3><p>Conectar colecionadores, fãs e novas gerações de jogadores.</p></div></article>
          <article><span><IconeAcessibilidade /></span><div><h3>Acessibilidade</h3><p>Reunir clássicos em um só lugar, com informações claras e confiáveis.</p></div></article>
        </div>
      </section>

      <section className="rg-sobre-cta" aria-label="Explorar catálogo">
        <span className="rg-sobre-pixels rg-sobre-pixels--esquerda" aria-hidden="true" />
        <div><h2>Sua próxima aventura começa aqui</h2><p>Explore nosso catálogo e reencontre os jogos que marcaram gerações.</p><Link to="/" className="rg-sobre-botao rg-btn-primary"><img className="rg-sobre-botao-icone" src={iconeControleCatalogo} alt="" aria-hidden="true" /> Explorar catálogo <IconeSeta /></Link></div>
        <span className="rg-sobre-pixels rg-sobre-pixels--direita" aria-hidden="true" />
      </section>

      <aside className="rg-sobre-academico">
        <span className="rg-sobre-academico-titulo"><IconeAcademico /><span><strong>Projeto acadêmico</strong><small>Desenvolvido por Mell Dias Vieira</small></span></span>
        <p>Trabalho acadêmico da disciplina Gestão do Ciclo de Vida da Aplicação, com o objetivo de desenvolver e evoluir uma loja virtual de jogos retrô, do catálogo à experiência de compra.</p>
      </aside>
    </section>
  )
}
