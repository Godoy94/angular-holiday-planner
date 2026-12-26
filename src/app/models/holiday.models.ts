export interface CountryOption {
  countryCode: string;
  name: string;
  /** Nome em português quando conhecido. */
  label: string;
}

export interface RawCountry {
  countryCode: string;
  name: string;
}

export interface RawHoliday {
  date: string;
  localName: string;
  name: string;
  countryCode: string;
  fixed: boolean;
  global: boolean;
  counties: string[] | null;
  launchYear: number | null;
  types: string[];
}

export interface RawLongWeekend {
  startDate: string;
  endDate: string;
  dayCount: number;
  needBridgeDay: boolean;
  bridgeDays?: string[] | null;
}

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface Holiday {
  date: string;
  localName: string;
  name: string;
  weekday: Weekday;
  weekdayLabel: string;
  month: number;
  global: boolean;
  counties: string[];
  types: string[];
  typeLabels: string[];
  /** Feriado cai em terça ou quinta, permitindo "emendar" a segunda ou a sexta. */
  bridgeSuggestion: string | null;
  isWeekend: boolean;
}

export interface LongWeekend {
  startDate: string;
  endDate: string;
  dayCount: number;
  needBridgeDay: boolean;
  bridgeDays: string[];
  label: string;
  isPast: boolean;
}

export interface Countdown {
  holiday: Holiday;
  days: number;
  label: string;
  /** Verdadeiro quando o feriado é do ano seguinte. */
  nextYear: boolean;
}

export interface MonthGroup {
  month: number;
  label: string;
  holidays: Holiday[];
}
