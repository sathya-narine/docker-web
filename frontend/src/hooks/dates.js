// Board meets on the second Monday of each month at 7:00 p.m.
export function nextBoardMeeting(from = new Date()) {
  const secondMonday = (year, month) => {
    const first = new Date(year, month, 1);
    const offset = (8 - first.getDay()) % 7; // days until first Monday
    return new Date(year, month, 1 + offset + 7, 19, 0);
  };
  let candidate = secondMonday(from.getFullYear(), from.getMonth());
  if (candidate < from) {
    candidate = secondMonday(from.getFullYear(), from.getMonth() + 1);
  }
  return candidate;
}

export function formatLongDate(date) {
  const d = typeof date === 'string' ? new Date(`${date}T12:00:00`) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
}

export function isoDate(date) {
  const d = typeof date === 'string' ? new Date(`${date}T12:00:00`) : date;
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
