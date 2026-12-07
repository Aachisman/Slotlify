const styles = {
  success: 'border-green-200 bg-green-50 text-green-800',
  error: 'border-red-200 bg-red-50 text-red-700',
  info: 'border-brand-100 bg-brand-50 text-brand-800',
}

// A coloured message box. type: "success" | "error" | "info"
function Alert({ type = 'info', children, className = '' }) {
  return (
    <div className={`rounded-md border p-3 text-sm ${styles[type]} ${className}`} role="alert">
      {children}
    </div>
  )
}

export default Alert
