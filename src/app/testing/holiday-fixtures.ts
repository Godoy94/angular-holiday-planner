import { RawHoliday, RawLongWeekend } from '../models/holiday.models';

export function rawHoliday(partial: Partial<RawHoliday> & { date: string }): RawHoliday {
  return {
    localName: 'Feriado',
    name: 'Holiday',
    countryCode: 'BR',
    fixed: false,
    global: true,
    counties: null,
    launchYear: null,
    types: ['Public'],
    ...partial,
  };
}

export const BR_2026: RawHoliday[] = [
  rawHoliday({ date: '2026-01-01', localName: 'Confraternização Universal', name: "New Year's Day" }),
  rawHoliday({ date: '2026-02-17', localName: 'Carnaval', name: 'Carnival', types: ['Bank', 'Optional'] }),
  rawHoliday({ date: '2026-04-03', localName: 'Sexta-feira Santa', name: 'Good Friday' }),
  rawHoliday({ date: '2026-04-21', localName: 'Dia de Tiradentes', name: 'Tiradentes Day' }),
  rawHoliday({ date: '2026-06-04', localName: 'Corpus Christi', name: 'Corpus Christi' }),
  rawHoliday({ date: '2026-07-09', localName: 'Revolução Constitucionalista de 1932', name: 'Constitutionalist Revolution', global: false, counties: ['BR-SP'] }),
  rawHoliday({ date: '2026-09-07', localName: 'Dia da Independência', name: 'Independence Day' }),
  rawHoliday({ date: '2026-12-25', localName: 'Natal', name: 'Christmas Day' }),
];

export const BR_2027: RawHoliday[] = [
  rawHoliday({ date: '2027-01-01', localName: 'Confraternização Universal', name: "New Year's Day" }),
];

export const LONG_WEEKENDS_2026: RawLongWeekend[] = [
  { startDate: '2026-04-18', endDate: '2026-04-21', dayCount: 4, needBridgeDay: true, bridgeDays: ['2026-04-20'] },
  { startDate: '2026-01-01', endDate: '2026-01-04', dayCount: 4, needBridgeDay: true, bridgeDays: ['2026-01-02'] },
  { startDate: '2026-12-25', endDate: '2026-12-27', dayCount: 3, needBridgeDay: false, bridgeDays: [] },
];
