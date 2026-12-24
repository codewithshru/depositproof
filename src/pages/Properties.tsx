import { House, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { buttonClass, ErrorNote, Loading, PageTitle } from '../components/ui'
import { useLoad } from '../hooks/useLoad'
import { listProperties } from '../lib/api'
import { formatDate } from '../lib/format'

export default function Properties() {
  const { data, error } = useLoad(listProperties, 'properties')

  return (
    <>
      <PageTitle title="My properties">One record for each home you rent.</PageTitle>
      <ErrorNote>{error}</ErrorNote>
      {!data && !error && <Loading />}
      {data && (
        <div className="space-y-6">
          <Link to="/properties/new" className={buttonClass()}>
            <Plus className="size-5" aria-hidden /> Add a property
          </Link>
          {!data.length && <p className="text-muted">Nothing here yet. Add the home you are renting to begin.</p>}
          <ul className="grid gap-5 sm:grid-cols-2">
            {data.map((property) => (
              <li key={property.id}>
                <Link to={`/properties/${property.id}`} className="card lift rise flex items-start gap-4 p-5">
                  <House className="size-7 shrink-0 text-forest" aria-hidden />
                  <span>
                    <strong className="block text-lg">{property.nickname}</strong>
                    <span className="block text-muted">{property.address}</span>
                    <span className="mt-2 block text-sm text-muted">Moved in {formatDate(property.move_in_date)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}
