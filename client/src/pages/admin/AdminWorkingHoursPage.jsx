import { useApiData } from '../../hooks/useApiData.js'
import { getWorkingHours } from '../../api/workingHours.js'
import WorkingHoursForm from '../../components/admin/WorkingHoursForm.jsx'
import Loader from '../../components/ui/Loader.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'

function AdminWorkingHoursPage() {
  const { data, loading, error, refetch } = useApiData(getWorkingHours, [])

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">Working hours</h1>
      <p className="mt-1 text-slate-600">Tick the days the clinic is open. Untick a day to close it.</p>

      <div className="mt-6">
        {loading && <Loader message="Loading hours..." />}
        {error && <ErrorMessage message={error.message} onRetry={refetch} />}
        {/* The form is shown only once the data has arrived, so it can
            start with the saved hours as its initial state. */}
        {data && !loading && <WorkingHoursForm workingHours={data.workingHours} />}
      </div>
    </div>
  )
}

export default AdminWorkingHoursPage
