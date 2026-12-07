const badges = {
  upcoming: { label: 'Upcoming', style: 'bg-brand-50 text-brand-700' },
  'in-progress': { label: 'In progress', style: 'bg-amber-50 text-amber-700' },
  completed: { label: 'Completed', style: 'bg-slate-100 text-slate-600' },
  cancelled: { label: 'Cancelled', style: 'bg-red-50 text-red-700' },
}

function StatusBadge({ status }) {
  const badge = badges[status]
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.style}`}>{badge.label}</span>
}

export default StatusBadge