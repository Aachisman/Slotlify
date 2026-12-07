import { useId } from 'react'

// A labelled text input that can show an error message under it.
// Any other props (type, value, onChange, ...) are passed to the <input>.
function Input({ label, error, className = '', ...rest }) {
  // useId gives a unique id, so clicking the label focuses the right input.
  const id = useId()

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        className={`w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600 ${
          error ? 'border-red-500' : 'border-slate-300'
        }`}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
}

export default Input
