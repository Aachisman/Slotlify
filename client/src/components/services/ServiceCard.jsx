import { Link } from 'react-router'
import { formatDuration, formatPrice } from '../../utils/format.js'

function ServiceCard({ service }) {
  return (
    <article className="flex flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800">{service.name}</h2>
      {service.description && <p className="mt-1 flex-1 text-sm text-slate-600">{service.description}</p>}

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-slate-500">
          <span className="font-semibold text-slate-800">{formatPrice(service.price)}</span>
          <span className="mx-2">·</span>
          {formatDuration(service.durationMinutes)}
        </div>
        <Link
          to={`/book/${service.id}`}
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Book
        </Link>
      </div>
    </article>
  )
}

export default ServiceCard
