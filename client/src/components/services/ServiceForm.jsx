import { useState } from 'react'
import { parseFieldErrors } from '../../utils/fieldErrors.js'
import Input from '../ui/Input.jsx'
import Button from '../ui/Button.jsx'
import Alert from '../ui/Alert.jsx'

// Form for adding or editing a service.
// initialService: the service being edited, or undefined when adding a new one.
// onSubmit(values): must return a Promise (the API call).
function ServiceForm({ initialService, onSubmit, onCancel }) {
  // Number inputs give text, so the form keeps text and converts when saving.
  const [form, setForm] = useState({
    name: initialService?.name ?? '',
    description: initialService?.description ?? '',
    durationMinutes: String(initialService?.durationMinutes ?? 15),
    price: String(initialService?.price ?? ''),
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors({})
    try {
      await onSubmit({
        name: form.name,
        description: form.description,
        durationMinutes: Number(form.durationMinutes),
        price: Number(form.price),
      })
    } catch (err) {
      const errors = parseFieldErrors(err.message)
      if (Object.keys(errors).length > 0) setFieldErrors(errors)
      else setError(err.message)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {error && <Alert type="error">{error}</Alert>}
      <Input label="Name" name="name" value={form.name} onChange={handleChange} error={fieldErrors.name} />

      <div>
        <label htmlFor="service-description" className="mb-1 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="service-description"
          name="description"
          rows={2}
          value={form.description}
          onChange={handleChange}
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input label="Duration (minutes)" name="durationMinutes" type="number" min={5} max={480} step={5}
          value={form.durationMinutes} onChange={handleChange} error={fieldErrors.durationMinutes} />
        <Input label="Price (₹)" name="price" type="number" min={0} step="0.01"
          value={form.price} onChange={handleChange} error={fieldErrors.price} />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" loading={saving}>
          {initialService ? 'Save changes' : 'Add service'}
        </Button>
      </div>
    </form>
  )
}

export default ServiceForm
