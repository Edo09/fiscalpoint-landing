import { useEffect, useState } from 'react'
import { ArrowUp } from './icons'

export default function ScrollTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function toTop() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className={`btn btn-secondary scroll-top${visible ? ' is-visible' : ''}`}
      onClick={toTop}
      aria-label="Volver arriba"
    >
      <ArrowUp size={20} />
    </button>
  )
}
