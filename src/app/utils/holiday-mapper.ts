import {
  Countdown,
  CountryOption,
  Holiday,
  LongWeekend,
  MonthGroup,
  RawCountry,
  RawHoliday,
  RawLongWeekend,
  Weekday,
} from '../models/holiday.models';
import {
  MONTH_LABELS,
  WEEKDAY_LABELS,
  diffInDays,
  formatRangeBr,
  weekdayOf,
} from './date-utils';

const TYPE_LABELS: Record<string, string> = {
  Public: 'Feriado nacional',
  Bank: 'Bancário',
  School: 'Escolar',
  Authorities: 'Repartições públicas',
  Optional: 'Facultativo',
  Observance: 'Data comemorativa',
};

export function typeLabel(type: string): string {
  return TYPE_LABELS[type] ?? type;
}

/** Sugere a "emenda" quando o feriado cai na terça ou na quinta. */
export function bridgeSuggestion(weekday: number): string | null {
  if (weekday === 2) return 'Emende a segunda-feira e tenha 4 dias de folga';
  if (weekday === 4) return 'Emende a sexta-feira e tenha 4 dias de folga';
  return null;
}

export function mapHoliday(raw: RawHoliday): Holiday {
  const weekday = weekdayOf(raw.date) as Weekday;
  return {
    date: raw.date,
    localName: raw.localName || raw.name,
    name: raw.name,
    weekday,
    weekdayLabel: WEEKDAY_LABELS[weekday],
    month: Number(raw.date.slice(5, 7)),
    global: raw.global !== false,
    counties: raw.counties ?? [],
    types: raw.types ?? [],
    typeLabels: (raw.types ?? []).map(typeLabel),
    bridgeSuggestion: bridgeSuggestion(weekday),
    isWeekend: weekday === 0 || weekday === 6,
  };
}

export function mapHolidays(raw: RawHoliday[] | null | undefined): Holiday[] {
  return (raw ?? [])
    .filter((h) => Boolean(h?.date))
    .map(mapHoliday)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function mapLongWeekend(raw: RawLongWeekend, todayIso: string): LongWeekend {
  return {
    startDate: raw.startDate,
    endDate: raw.endDate,
    dayCount: raw.dayCount,
    needBridgeDay: Boolean(raw.needBridgeDay),
    bridgeDays: raw.bridgeDays ?? [],
    label: formatRangeBr(raw.startDate, raw.endDate),
    isPast: raw.endDate < todayIso,
  };
}

export function mapLongWeekends(raw: RawLongWeekend[] | null | undefined, todayIso: string): LongWeekend[] {
  return (raw ?? [])
    .filter((w) => Boolean(w?.startDate && w?.endDate))
    .map((w) => mapLongWeekend(w, todayIso))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export function groupByMonth(holidays: Holiday[]): MonthGroup[] {
  const groups = new Map<number, Holiday[]>();
  for (const h of holidays) {
    const list = groups.get(h.month) ?? [];
    list.push(h);
    groups.set(h.month, list);
  }
  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([month, list]) => ({ month, label: MONTH_LABELS[month - 1], holidays: list }));
}

/**
 * Próximo feriado a partir de hoje (inclusive). Se o ano selecionado já terminou,
 * usa o primeiro feriado do ano seguinte, quando disponível.
 */
export function findNextHoliday(
  holidays: Holiday[],
  todayIso: string,
  nextYearHolidays: Holiday[] = [],
): Countdown | null {
  const upcoming = holidays.find((h) => h.date >= todayIso);
  const holiday = upcoming ?? nextYearHolidays[0];
  if (!holiday) return null;
  const days = diffInDays(todayIso, holiday.date);
  const label = days === 0 ? 'É hoje!' : days === 1 ? 'Amanhã' : `Faltam ${days} dias`;
  return { holiday, days, label, nextYear: !upcoming };
}

export function countryLabel(code: string, fallback: string): string {
  try {
    const display = new Intl.DisplayNames(['pt-BR'], { type: 'region' });
    const label = display.of(code.toUpperCase());
    return label && label !== code.toUpperCase() ? label : fallback;
  } catch {
    return fallback;
  }
}

export function mapCountries(raw: RawCountry[] | null | undefined): CountryOption[] {
  return (raw ?? [])
    .filter((c) => Boolean(c?.countryCode))
    .map((c) => ({
      countryCode: c.countryCode.toUpperCase(),
      name: c.name,
      label: countryLabel(c.countryCode, c.name),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
}

export function flagEmoji(code: string): string {
  const upper = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '🏳️';
  return String.fromCodePoint(...[...upper].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
}
