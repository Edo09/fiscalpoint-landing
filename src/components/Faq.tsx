import { FAQS } from '../data'

export default function Faq() {
  return (
    <section id="faq" className="faq" aria-labelledby="faq-title">
      <div className="wrap split">
        <h2 id="faq-title" className="display display-2">Preguntas</h2>
        <div className="qa-list">
          {FAQS.map((f) => (
            <details key={f.q} className="qa">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
