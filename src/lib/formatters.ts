import { TODAY_ISO } from '../types';

const MONTHS_SHORT_TR = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
];

const MONTHS_FULL_TR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

const DAYS_FULL_TR = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function toISODate(year: number, monthZeroBased: number, day: number): string {
  const m = String(monthZeroBased + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function formatRelativeOrShortDate(iso: string): string {
  if (iso === TODAY_ISO) return 'Bugün';
  if (iso === '2026-12-21') return 'Dün';
  if (iso === '2026-12-23') return 'Yarın';
  const date = parseISODate(iso);
  return `${date.getDate()} ${MONTHS_SHORT_TR[date.getMonth()]}`;
}

export function formatFullDateWithYear(iso: string): string {
  const date = parseISODate(iso);
  return `${date.getDate()} ${MONTHS_SHORT_TR[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDayGroupHeading(iso: string): string {
  const date = parseISODate(iso);
  const base = `${date.getDate()} ${MONTHS_FULL_TR[date.getMonth()]} ${DAYS_FULL_TR[date.getDay()]}`;
  if (iso === TODAY_ISO) return `Bugün · ${base}`;
  if (iso === '2026-12-23') return `Yarın · ${base}`;
  return base;
}

export function getMonthTitleTR(year: number, monthZeroBased: number): string {
  return `${MONTHS_FULL_TR[monthZeroBased]} ${year}`;
}

export function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ÖĞ';
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase('tr-TR');
  return (parts[0][0] + parts[parts.length - 1][0]).toLocaleUpperCase('tr-TR');
}

export function slugifyId(text: string): string {
  const map: Record<string, string> = {
    ç: 'c',
    ğ: 'g',
    ı: 'i',
    i: 'i',
    ö: 'o',
    ş: 's',
    ü: 'u',
    Ç: 'c',
    Ğ: 'g',
    İ: 'i',
    I: 'i',
    Ö: 'o',
    Ş: 's',
    Ü: 'u',
  };
  const replaced = text
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
  return replaced
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function clampStr(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function trLower(text: string): string {
  return text.toLocaleLowerCase('tr-TR');
}

export interface CalendarCell {
  iso: string;
  day: number;
  inCurrentMonth: boolean;
}

export function buildMonthGrid(year: number, monthZeroBased: number): CalendarCell[] {
  const firstDay = new Date(year, monthZeroBased, 1);
  // Monday-based index (0=Mon, 6=Sun)
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, monthZeroBased + 1, 0).getDate();
  const prevMonthDays = new Date(year, monthZeroBased, 0).getDate();

  const cells: CalendarCell[] = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    const day = prevMonthDays - i;
    const prevDate = new Date(year, monthZeroBased - 1, day);
    cells.push({
      iso: toISODate(prevDate.getFullYear(), prevDate.getMonth(), prevDate.getDate()),
      day,
      inCurrentMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      iso: toISODate(year, monthZeroBased, d),
      day: d,
      inCurrentMonth: true,
    });
  }

  const remaining = (7 - (cells.length % 7)) % 7;
  for (let d = 1; d <= remaining; d++) {
    const nextDate = new Date(year, monthZeroBased + 1, d);
    cells.push({
      iso: toISODate(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate()),
      day: d,
      inCurrentMonth: false,
    });
  }

  return cells;
}
