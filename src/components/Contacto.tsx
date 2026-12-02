import { useState, type FormEvent } from 'react'
import { WhatsAppIcon } from './icons'
import { WHATSAPP_URL, PHONE_TEL, EMAIL, PHONE_DISPLAY, CONTACT_NAME } from '../data'

// FormSubmit delivers submissions to EMAIL with no backend.
// First real submission triggers a one-time activation email (click to confirm).
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL}`

type Status = 'idle' | 'sending' | 'sent' | 'error'

function ContactForm() {
  const [status, setStatus] = useState<Status>('idle')

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)

    // Honeypot: bots fill the hidden field → pretend success, send nothing.
    if (data.get('_honey')) {
      setStatus('sent')
      return
    }

    setStatus('sending')
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      })
      if (!res.ok) throw new Error('request failed')
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div aria-live="polite">
      {status === 'sent' ? (
        <div className="form form-ok">
          <h3>Listo.</h3>
          <p>Recibimos tus datos y te escribimos pronto. ¿Tienes prisa? Escríbenos por WhatsApp.</p>
          <a className="btn btn-primary" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={20} />
            Abrir WhatsApp
          </a>
        </div>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          <h3>O déjanos tus datos</h3>

          {/* FormSubmit config */}
          <input type="hidden" name="_subject" value="Nueva solicitud de demo · FiscalPoint" />
          <input type="hidden" name="_template" value="table" />
          <input type="hidden" name="_captcha" value="false" />
          {/* Honeypot: hidden from humans, catches bots */}
          <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />

          <label className="field">
            <span>Nombre</span>
            <input required type="text" name="nombre" autoComplete="name" />
          </label>
          <label className="field">
            <span>Teléfono o WhatsApp</span>
            <input required type="tel" name="telefono" autoComplete="tel" inputMode="tel" />
          </label>
          <label className="field">
            <span>Correo <small>(opcional)</small></span>
            <input type="email" name="correo" autoComplete="email" inputMode="email" />
          </label>

          {status === 'error' && (
            <p role="alert" className="form-error">
              No se pudo enviar. Intenta de nuevo o escríbenos por WhatsApp.
            </p>
          )}
          <button className="btn btn-primary" type="submit" disabled={status === 'sending'} aria-busy={status === 'sending'}>
            {status === 'sending' ? 'Enviando…' : 'Enviar'}
          </button>
        </form>
      )}
    </div>
  )
}

export default function Contacto() {
  return (
    <section id="contacto" className="contact" aria-labelledby="contacto-title">
      <div className="wrap contact-grid">
        <div className="contact-copy">
          <h2 id="contacto-title" className="display display-2">Agenda una evaluación de 30 minutos.</h2>
          <p>Sin compromiso.</p>
          <a className="btn btn-primary" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon size={20} />
            Escríbenos por WhatsApp
          </a>
          <div className="contact-lines">
            <span>{`Llama a ${CONTACT_NAME}`}</span>
            <a className="contact-phone" href={PHONE_TEL}>{PHONE_DISPLAY}</a>
            <a className="contact-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
