import {
  diffInDays,
  formatDateBr,
  formatRangeBr,
  formatShortBr,
  parseIsoDate,
  toIsoDate,
  weekdayOf,
} from './date-utils';

describe('date-utils', () => {
  it('deve interpretar datas ISO sem deslocamento de fuso', () => {
    expect(parseIsoDate('2026-01-01').getUTCDay()).toBe(4);
    expect(weekdayOf('2026-04-21')).toBe(2);
    expect(weekdayOf('2026-12-25')).toBe(5);
  });

  it('deve converter Date local para ISO', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('deve calcular diferença em dias atravessando meses e anos', () => {
    expect(diffInDays('2026-12-26', '2027-01-01')).toBe(6);
    expect(diffInDays('2026-02-27', '2026-03-01')).toBe(2);
    expect(diffInDays('2026-05-01', '2026-05-01')).toBe(0);
  });

  it('deve formatar datas em pt-BR', () => {
    expect(formatDateBr('2026-04-21')).toBe('21/04/2026');
    expect(formatDateBr('')).toBe('—');
    expect(formatShortBr('2026-04-21')).toBe('21/04');
  });

  it('deve formatar intervalos', () => {
    expect(formatRangeBr('2026-04-18', '2026-04-21')).toBe('18/04 a 21/04/2026');
    expect(formatRangeBr('2026-12-31', '2027-01-02')).toBe('31/12/2026 a 02/01/2027');
    expect(formatRangeBr('2026-05-01', '2026-05-01')).toBe('01/05/2026');
  });
});
