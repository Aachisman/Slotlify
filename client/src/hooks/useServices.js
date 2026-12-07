import { useApiData } from './useApiData.js'
import { listServices } from '../api/services.js'

export function useServices(search = '') {
  const { data, ...rest } = useApiData(() => listServices(search), [search])
  return { services: data?.services ?? [], ...rest }
}
