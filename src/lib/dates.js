/* Days as text (2026-12-31), in the time zone of the person who uses the trainer. */

export const dayKey = d => {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
export const addDays = (s, n) => {
  const [y, m, d] = s.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
};
export const isDayKey = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x);
