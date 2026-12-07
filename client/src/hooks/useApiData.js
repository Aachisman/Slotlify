import { useCallback, useEffect, useState } from 'react'

// Shared logic for loading data from the API.
// loadFn: a function that returns a Promise (an API call)
// deps:   values that should trigger a reload when they change (like useEffect)
// Returns { data, loading, error, refetch }.
export function useApiData(loadFn, deps) {
  const [reloadCount, setReloadCount] = useState(0)
  // Each request gets a key made from its inputs. The result remembers which key it
  // belongs to, so "loading" is simply: "the latest result is not for the current key".
  const requestKey = JSON.stringify([...deps, reloadCount])
  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    // If deps change before the answer arrives, ignore the old (stale) answer.
    let ignore = false

    loadFn()
      .then((data) => {
        if (!ignore) setResult({ key: requestKey, data, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult((prev) => ({ key: requestKey, data: prev.data, error }))
      })

    return () => {
      ignore = true
    }
    // loadFn changes on every render, so we only re-run when the request key changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  const refetch = useCallback(() => setReloadCount((count) => count + 1), [])

  return {
    data: result.data,
    loading: result.key !== requestKey,
    error: result.key === requestKey ? result.error : null,
    refetch,
  }
}
