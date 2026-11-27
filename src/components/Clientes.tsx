import { useState } from 'react'
import { CLIENTES } from '../data'
import { CLIENT_LOGO_FILES } from '../content/clients.generated'
import { InfinityIcon, PauseIcon, PlayIcon } from './icons'

/**
 * One group lists every client twice, so even a very wide screen never shows a gap in the loop.
 * Only the first copy of each logo is exposed to assistive tech; every repeat is decorative.
 */
function Group({ copy = false }: { copy?: boolean }) {
  return (
    <ul className="clients-group" aria-hidden={copy ? true : undefined}>
      {[0, 1].flatMap((lap) =>
        CLIENTES.map((c) => {
          const decorative = copy || lap === 1
          return (
            <li key={`${lap}-${c.logo}`} className="client" aria-hidden={decorative ? true : undefined}>
              <img
                src={`/assets/clients/${CLIENT_LOGO_FILES[c.logo]}`}
                width={600}
                height={300}
                loading="lazy"
                decoding="async"
                alt={decorative ? '' : `Logo de ${c.name}`}
              />
            </li>
          )
        }),
      )}
    </ul>
  )
}

export default function Clientes() {
  const [paused, setPaused] = useState(false)

  return (
    <section id="clientes" className="band-sand clients" aria-labelledby="clientes-title">
      <div className="container clients-top">
        <div className="section-head">
          <span className="eyebrow">Nuestros clientes</span>
          <h2 id="clientes-title" className="section-title">Negocios que facturan sin límites</h2>
          <p className="section-sub">
            Cada cliente emite todos los e-CF que necesita con una sola suscripción, sin topes por plan.
          </p>
          <span className="inf-badge">
            <span className="inf-ic"><InfinityIcon size={18} /></span>
            e-CF ilimitados · una sola suscripción
          </span>
        </div>
      </div>

      <div
        className={`clients-marquee${paused ? ' is-paused' : ''}`}
        role="region"
        aria-roledescription="carrusel"
        aria-label="Logos de nuestros clientes"
        tabIndex={0}
      >
        <div className="clients-track">
          <Group />
          <Group copy />
        </div>
      </div>

      <div className="container clients-ctl">
        <button type="button" className="clients-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? <PlayIcon size={13} /> : <PauseIcon size={13} />}
          {paused ? 'Reanudar' : 'Pausar'}
        </button>
      </div>
    </section>
  )
}
