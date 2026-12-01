import { Link } from 'react-router-dom'
import { WHATSAPP_URL, PHONE_TEL, EMAIL, PHONE_DISPLAY, APP_URL, INSTAGRAM_URL } from '../data'

const hasInstagramUrl = INSTAGRAM_URL.trim().length > 0

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <Link to="/" className="brand" aria-label="FiscalPoint, inicio">
          <img
            src="/assets/fp-icon-160.png"
            alt=""
            aria-hidden="true"
            className="brand-icon"
            width={44}
            height={44}
            loading="lazy"
          />
          <span className="brand-word">Fiscal<b>Point</b></span>
        </Link>
        <nav className="footer-links" aria-label="Pie de página">
          <Link to="/blog">Blog</Link>
          <a href={APP_URL} target="_blank" rel="noopener noreferrer">Iniciar sesión</a>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a href={PHONE_TEL}>{PHONE_DISPLAY}</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          {hasInstagramUrl && (
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">Instagram</a>
          )}
        </nav>
        <p className="footer-note">© 2026 FiscalPoint. República Dominicana.</p>
      </div>
    </footer>
  )
}
