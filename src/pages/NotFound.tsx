import { Link } from 'react-router-dom'
import Shell from '../components/Shell'

export default function NotFound() {
  return (
    <Shell>
      <section className="wrap notfound">
        <div className="sheet">
          <span className="stamp">Error 404</span>
          <h1 className="display display-2">Página no encontrada</h1>
          <p className="lead">
            La página que buscas no existe o fue movida. Vuelve al inicio o explora el blog.
          </p>
          <div className="actions">
            <Link className="btn btn-primary" to="/">Ir al inicio</Link>
            <Link className="btn btn-secondary" to="/blog">Ver el blog</Link>
          </div>
        </div>
      </section>
    </Shell>
  )
}
