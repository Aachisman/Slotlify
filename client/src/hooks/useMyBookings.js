import { useApiData } from './useApiData.js'
import { listMyBookings } from '../api/bookings.js'

export function useMyBookings() {
  const { data, ...rest } = useApiData(listMyBookings, [])
  return { bookings: data?.bookings ?? [], ...rest }
}
