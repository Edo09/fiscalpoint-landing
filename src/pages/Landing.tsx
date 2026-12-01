import Shell from '../components/Shell'
import Hero from '../components/Hero'
import Clientes from '../components/Clientes'
import Pos from '../components/Pos'
import Precios from '../components/Precios'
import Pasos from '../components/Pasos'
import Faq from '../components/Faq'
import Contacto from '../components/Contacto'

export default function Landing() {
  return (
    <Shell>
      <Hero />
      <Clientes />
      <Pos />
      <Precios />
      <Pasos />
      <Faq />
      <Contacto />
    </Shell>
  )
}
