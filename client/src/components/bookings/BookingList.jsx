import BookingCard from './BookingCard.jsx'

function BookingList({ bookings, now, onCancel }) {
  return (
    <div className="space-y-3">
      {bookings.map((booking) => (
        <BookingCard key={booking.id} booking={booking} now={now} onCancel={onCancel} />
      ))}
    </div>
  )
}

export default BookingList
