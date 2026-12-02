import { WhatsAppIcon } from './icons'
import { WHATSAPP_URL } from '../data'

export default function Pos() {
  return (
    <section id="pos" className="pos" aria-labelledby="pos-title">
      {/* Old id of the POS announcement: links already shared as /#novedades still land here */}
      <span id="novedades" className="anchor" />
      <div className="wrap pos-grid">
        <figure className="pos-shot">
          <picture>
            <source srcSet="/assets/fp-pos-cobro.webp" type="image/webp" />
            <img
              src="/assets/fp-pos-cobro-opt.png"
              alt="FiscalPoint POS: pantalla de cobro con efectivo, tarjeta o transferencia y teclado numérico"
              width={653}
              height={691}
              loading="lazy"
              decoding="async"
            />
          </picture>
        </figure>
        <div className="pos-copy">
          <h2 id="pos-title" className="display display-2">FiscalPoint POS</h2>
          <p>Vende, cobra y factura desde la caja. Efectivo, tarjeta o transferencia, y crédito fiscal con RNC.</p>
          <a className="btn btn-primary" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={20} />
            Pedir demo
          </a>
        </div>
      </div>
    </section>
  )
}
