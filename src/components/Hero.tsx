import { WhatsAppIcon } from './icons'
import HeroVisual from './HeroVisual'
import { WHATSAPP_URL } from '../data'

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <h1 id="hero-title" className="display">Emite tus <span className="nw">e-CF</span> y cumple con la DGII.</h1>
          <p className="lead">
            Te acompañamos en la certificación y te damos la plataforma en la nube para facturar.
          </p>
          <div className="actions">
            <a className="btn btn-primary" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={20} />
              Escríbenos por WhatsApp
            </a>
            <a className="link" href="#planes">Ver precios</a>
          </div>
        </div>

        <figure className="hero-shot">
          <HeroVisual />
        </figure>
      </div>
    </section>
  )
}
