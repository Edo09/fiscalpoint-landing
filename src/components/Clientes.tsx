import { CLIENTES } from '../data'
import { CLIENT_LOGO_FILES } from '../content/clients.generated'

export default function Clientes() {
  return (
    <section id="clientes" className="clients" aria-labelledby="clientes-title">
      <div className="wrap">
        <h2 id="clientes-title">Ya facturan con FiscalPoint</h2>
        <ul className="clients-grid">
          {CLIENTES.map((c) => (
            <li key={c.logo}>
              <img
                src={`/assets/clients/${CLIENT_LOGO_FILES[c.logo]}`}
                width={600}
                height={300}
                loading="lazy"
                decoding="async"
                alt={`Logo de ${c.name}`}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
