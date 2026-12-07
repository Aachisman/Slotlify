import { useApiData } from './useApiData.js'
import { getSlots } from '../api/slots.js'

// Reloads automatically whenever the service or the date changes.
// If there is no date yet, it returns no slots without calling the API.
export function useSlots(serviceId, date) {
  const { data, ...rest } = useApiData(
    () => (date ? getSlots(serviceId, date) : Promise.resolve({ slots: [] })),
    [serviceId, date],
  )
  return { slots: data?.slots ?? [], ...rest }
}
