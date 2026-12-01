import { STEPS, NECESITAS } from '../data'

/** "a, b y c" */
function lista(items: string[]) {
  if (items.length < 2) return items.join('')
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`
}

export default function Pasos() {
  return (
    <section id="proceso" className="steps" aria-labelledby="pasos-title">
      <div className="wrap split">
        <h2 id="pasos-title" className="display display-2">Cómo empezar</h2>
        <div>
          <ol className="steps-list">
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          {/* id kept from the old "Requisitos" section: the blog posts link to /#requisitos */}
          <p id="requisitos" className="steps-need">{`Para empezar necesitas ${lista(NECESITAS)}.`}</p>
        </div>
      </div>
    </section>
  )
}
