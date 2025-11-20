// src/utils/format.ts

// Format a variety of backend date shapes into yyyy-MM-dd
export function formatDateDisplay(value: any): string {
  if (value === null || value === undefined) return '';

  // If backend sends [year, month, day] (LocalDate JSON array)
  if (Array.isArray(value) && value.length >= 3) {
    const [y, m, d] = value;
    return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  const s = String(value);

  // Already looks like "yyyy-MM-dd"
  if (s.includes('-')) return s;

  // If it's "yyyymmdd"
  if (/^\d{8}$/.test(s)) {
    const y = s.slice(0, 4);
    const m = s.slice(4, 6);
    const d = s.slice(6, 8);
    return `${y}-${m}-${d}`;
  }

  // Fallback – just show whatever it is
  return s;
}

// Format a variety of backend time shapes into HH:mm
export function formatTimeDisplay(value: any): string {
  if (value === null || value === undefined) return '';

  // If backend sends [hour, minute] (LocalTime JSON array)
  if (Array.isArray(value) && value.length >= 2) {
    const [h, m] = value;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  const s = String(value);

  // Already formatted "HH:mm"
  if (s.includes(':')) return s;

  // Numeric like 930, 120, 1000 → 09:30, 01:20, 10:00
  if (/^\d{3,4}$/.test(s)) {
    const padded = s.padStart(4, '0');
    const h = padded.slice(0, 2);
    const m = padded.slice(2, 4);
    return `${h}:${m}`;
  }

  // Fallback
  return s;
}
