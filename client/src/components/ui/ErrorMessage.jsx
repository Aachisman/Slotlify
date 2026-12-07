import Button from './Button.jsx'

// Shows an error. If onRetry is given, also shows a "Try again" button.
function ErrorMessage({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="rounded-md border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
      <p>{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export default ErrorMessage
