import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth.js'
import { parseFieldErrors } from '../utils/fieldErrors.js'
import Input from '../components/ui/Input.jsx'
import Button from '../components/ui/Button.jsx'
import Alert from '../components/ui/Alert.jsx'

const emptyForm = { fullName: '', email: '', phone: '', password: '', confirmPassword: '' }

function RegisterPage() {
  const { register, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from ?? '/'

  // One state object for the whole form.
  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (isLoggedIn) return <Navigate to={redirectTo} replace />

  // One change handler for every input, using the input's name.
  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  // Checks we can do before asking the server.
  function validate() {
    const errors = {}
    if (form.fullName.trim().length < 3) errors.fullName = 'must be at least 3 characters'
    if (!/^[6-9]\d{9}$/.test(form.phone)) errors.phoneNumber = 'enter a 10-digit Indian mobile number'
    if (form.password.length < 8) errors.password = 'must be at least 8 characters'
    if (form.password !== form.confirmPassword) errors.confirmPassword = 'passwords do not match'
    return errors
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        phoneNumber: `+91${form.phone}`, // the API expects +91 in front
        password: form.password,
      })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      const serverFieldErrors = parseFieldErrors(err.message)
      if (Object.keys(serverFieldErrors).length > 0) setFieldErrors(serverFieldErrors)
      else setError(err.message) // e.g. "This email is already registered"
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-bold">Create an account</h1>
      <p className="mt-1 text-sm text-slate-600">Book clinic appointments in a few clicks.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        {error && <Alert type="error">{error}</Alert>}

        <Input label="Full name" name="fullName" autoComplete="name"
          value={form.fullName} onChange={handleChange} error={fieldErrors.fullName} />
        <Input label="Email" name="email" type="email" autoComplete="email"
          value={form.email} onChange={handleChange} error={fieldErrors.email} />

        <div>
          <Input label="Mobile number" name="phone" type="tel" inputMode="numeric" maxLength={10}
            placeholder="9876543210" autoComplete="tel-national"
            value={form.phone}
            onChange={(e) => handleChange({ target: { name: 'phone', value: e.target.value.replace(/\D/g, '') } })}
            error={fieldErrors.phoneNumber} />
          <p className="mt-1 text-xs text-slate-500">10 digits. +91 is added for you.</p>
        </div>

        <Input label="Password" name="password" type="password" autoComplete="new-password"
          value={form.password} onChange={handleChange} error={fieldErrors.password} />
        <Input label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password"
          value={form.confirmPassword} onChange={handleChange} error={fieldErrors.confirmPassword} />

        <Button type="submit" loading={submitting} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" state={location.state} className="font-medium text-brand-700 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage
