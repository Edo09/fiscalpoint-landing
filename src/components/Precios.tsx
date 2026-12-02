import { WhatsAppIcon } from './icons'
import { WHATSAPP_URL } from '../data'

interface LineProps {
  name: string
  note: string
  /** One string on purpose: the amount must render as a single text node ("RD$ 2,000"). */
  price: string
  per?: string
}

function Line({ name, note, price, per }: LineProps) {
  return (
    <div className="line">
      <span className="line-name">{name}</span>
      <span className="line-dots" aria-hidden="true" />
      <span className="line-price">
        <span className="price">{price}</span>
        {per && <small>{per}</small>}
      </span>
      <span className="line-note">{note}</span>
    </div>
  )
}

export default function Precios() {
  return (
    <section id="planes" className="prices" aria-labelledby="precios-title">
      <div className="wrap prices-grid">
        <div className="prices-copy">
          <h2 id="precios-title" className="display display-2">Precios</h2>
          <p>Pagas la certificación una vez y eliges una mensualidad: Web App o Integración API, según cómo factures.</p>
          <a className="btn btn-primary" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={20} />
            Escríbenos por WhatsApp
          </a>
        </div>

        <div className="receipt">
          <div className="receipt-brand">
            <img src="/assets/fp-icon-160.png" alt="" aria-hidden="true" width={40} height={40} loading="lazy" />
            <span className="brand-word">Fiscal<b>Point</b></span>
          </div>
          <Line name="Certificación DGII" note="Pago único" price="RD$ 2,000" />
          {/* A receipt reads as "pay every line", so the two monthly plans say they are alternatives */}
          <div className="receipt-sep">
            <span>Cada mes</span>
            <span className="stamp">Elige una</span>
          </div>
          <Line name="Web App" note="Factura y gestiona en la nube" price="RD$ 2,000" per="/ mes" />
          <p className="receipt-or"><span>o</span></p>
          <Line name="Integración API" note="Conecta tu ERP, POS o contabilidad" price="RD$ 1,500" per="/ mes" />
          <p className="receipt-foot">Sin límite de e-CF</p>
        </div>
      </div>
    </section>
  )
}
