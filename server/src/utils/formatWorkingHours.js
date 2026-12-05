const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Always returns all 7 days. Days without a row in the database are closed.
// pg returns TIME as "09:00:00", so we keep only "09:00".
function formatWorkingHours(rows) {
  return DAY_NAMES.map((dayName, index) => {
    const weekday = index + 1;
    const row = rows.find((r) => r.weekday === weekday);

    return {
      weekday,
      dayName,
      isOpen: Boolean(row),
      start: row ? row.start_time.slice(0, 5) : null,
      end: row ? row.end_time.slice(0, 5) : null,
    };
  });
}

export default formatWorkingHours;