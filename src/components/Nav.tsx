import { Link } from 'react-router-dom'
import { WhatsAppIcon } from './icons'
import { WHATSAPP_URL, APP_URL } from '../data'

// Los enlaces a secciones son absolutos (`/#id`) para que también funcionen desde /blog.
export default function Nav() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand" aria-label="FiscalPoint, inicio">
          <img
            src="/assets/fp-icon-160.png"
            alt=""
            aria-hidden="true"
            className="brand-icon"
            width={44}
            height={44}
          />
          <span className="brand-word">Fiscal<b>Point</b></span>
        </Link>
        <nav className="site-nav" aria-label="Principal">
          <a href="/#planes">Precios</a>
          <a href="/#faq">Preguntas</a>
          <Link to="/blog">Blog</Link>
          <a href={APP_URL} target="_blank" rel="noopener noreferrer">Iniciar sesión</a>
        </nav>
        <a className="btn btn-primary btn-sm" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon size={18} />
          WhatsApp
        </a>
      </div>
    </header>
  )
}
