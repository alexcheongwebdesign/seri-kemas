import { Link } from 'react-router-dom'
import { useMeta } from '../lib/meta'

export default function NotFound() {
  useMeta('Page not found', 'The page you were looking for could not be found.')
  return (
    <section className="page-hero tiles tiles--light notfound">
      <div className="wrap wrap--narrow">
        <p className="notfound__code" aria-hidden="true">404</p>
        <h1>This corner is already clean</h1>
        <p className="lead">There's nothing at this address. The link may be out of date. Try one of these instead.</p>
        <div className="page-hero__actions">
          <Link to="/services" className="btn btn--primary">See our services</Link>
          <Link to="/" className="btn btn--outline">Go to the home page</Link>
        </div>
      </div>
    </section>
  )
}
