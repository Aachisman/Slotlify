import { useState } from 'react'
import { useServices } from '../hooks/useServices.js'
import { useDebounce } from '../hooks/useDebounce.js'
import ServiceCard from '../components/services/ServiceCard.jsx'
import ClinicHours from '../components/services/ClinicHours.jsx'
import Loader from '../components/ui/Loader.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'

function ServicesPage() {
  const [search, setSearch] = useState('')
  // Wait until the user stops typing before searching.
  const debouncedSearch = useDebounce(search.trim(), 300)
  const { services, loading, error, refetch } = useServices(debouncedSearch)

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_290px]">
      <section>
        <h1 className="text-2xl font-bold">Our services</h1>
        <p className="mt-1 text-slate-600">Choose a service to see available appointment times.</p>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search services, e.g. consultation"
          aria-label="Search services"
          className="mt-6 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600"
        />

        <div className="mt-6">
          {loading && <Loader message="Loading services..." />}
          {error && <ErrorMessage message={error.message} onRetry={refetch} />}
          {!loading && !error && services.length === 0 && (
            <EmptyState
              title={debouncedSearch ? `No services match "${debouncedSearch}"` : 'No services available yet'}
              message={debouncedSearch ? 'Try a different word.' : 'Please check back later.'}
            />
          )}
          {!loading && !error && services.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      <ClinicHours />
    </div>
  )
}

export default ServicesPage
