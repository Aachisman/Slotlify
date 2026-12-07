import { useState } from 'react'
import { useApiData } from '../../hooks/useApiData.js'
import { createService, listAllServices, updateService } from '../../api/services.js'
import { formatDuration, formatPrice } from '../../utils/format.js'
import ServiceForm from '../../components/services/ServiceForm.jsx'
import Modal from '../../components/ui/Modal.jsx'
import Button from '../../components/ui/Button.jsx'
import Alert from '../../components/ui/Alert.jsx'
import Loader from '../../components/ui/Loader.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'

function AdminServicesPage() {
  const { data, loading, error, refetch } = useApiData(listAllServices, [])
  const services = data?.services ?? []

  // editing: null = form closed, 'new' = adding, a service object = editing it
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const [togglingId, setTogglingId] = useState(null)
  const [toggleError, setToggleError] = useState('')

  async function handleSave(values) {
    if (editing === 'new') {
      await createService(values)
      setMessage(`"${values.name}" was added.`)
    } else {
      await updateService(editing.id, values)
      setMessage(`"${values.name}" was updated.`)
    }
    setEditing(null)
    refetch()
  }

  async function handleToggle(service) {
    setTogglingId(service.id)
    setToggleError('')
    try {
      await updateService(service.id, { isActive: !service.isActive })
      setMessage(`"${service.name}" is now ${service.isActive ? 'hidden from patients' : 'available to book'}.`)
      refetch()
    } catch (err) {
      setToggleError(err.message)
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manage services</h1>
          <p className="mt-1 text-slate-600">Inactive services are hidden from patients but keep their booking history.</p>
        </div>
        <Button onClick={() => setEditing('new')}>+ Add service</Button>
      </div>

      {message && <Alert type="success" className="mt-4">{message}</Alert>}
      {toggleError && <Alert type="error" className="mt-4">{toggleError}</Alert>}

      <div className="mt-6">
        {loading && services.length === 0 && <Loader message="Loading services..." />}
        {error && <ErrorMessage message={error.message} onRetry={refetch} />}
        {!loading && !error && services.length === 0 && (
          <EmptyState title="No services yet" message="Add the first service patients can book." />
        )}

        {services.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Service</th>
                  <th className="px-4 py-3 font-medium">Duration</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {services.map((service) => (
                  <tr key={service.id} className={service.isActive ? '' : 'text-slate-400'}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{service.name}</p>
                      {service.description && <p className="text-xs text-slate-500">{service.description}</p>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDuration(service.durationMinutes)}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatPrice(service.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        service.isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {service.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Button variant="secondary" className="mr-2" onClick={() => setEditing(service)}>
                        Edit
                      </Button>
                      <Button variant="secondary" loading={togglingId === service.id} onClick={() => handleToggle(service)}>
                        {service.isActive ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={editing !== null} title={editing === 'new' ? 'Add a service' : 'Edit service'} onClose={() => setEditing(null)}>
        {/* key resets the form when switching between services */}
        <ServiceForm
          key={editing === 'new' ? 'new' : editing?.id}
          initialService={editing === 'new' ? undefined : editing}
          onSubmit={handleSave}
          onCancel={() => setEditing(null)}
        />
      </Modal>
    </div>
  )
}

export default AdminServicesPage
