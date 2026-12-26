import { BR_2026, BR_2027, LONG_WEEKENDS_2026, rawHoliday } from '../testing/holiday-fixtures';
import {
  bridgeSuggestion,
  countryLabel,
  findNextHoliday,
  flagEmoji,
  groupByMonth,
  mapCountries,
  mapHolidays,
  mapLongWeekends,
  typeLabel,
} from './holiday-mapper';

describe('holiday-mapper', () => {
  it('deve mapear feriados com dia da semana e ordenar por data', () => {
    const list = mapHolidays([...BR_2026].reverse());
    expect(list[0].date).toBe('2026-01-01');
    const tiradentes = list.find((h) => h.localName === 'Dia de Tiradentes')!;
    expect(tiradentes.weekdayLabel).toBe('terça-feira');
    expect(tiradentes.month).toBe(4);
    expect(tiradentes.typeLabels).toEqual(['Feriado nacional']);
  });

  it('deve identificar feriados regionais e de fim de semana', () => {
    const list = mapHolidays(BR_2026);
    const regional = list.find((h) => !h.global)!;
    expect(regional.counties).toEqual(['BR-SP']);
    expect(list.find((h) => h.date === '2026-09-07')!.isWeekend).toBe(false);
  });

  it('deve sugerir emenda para feriados na terça ou quinta', () => {
    expect(bridgeSuggestion(2)).toContain('segunda-feira');
    expect(bridgeSuggestion(4)).toContain('sexta-feira');
    expect(bridgeSuggestion(5)).toBeNull();
    const list = mapHolidays(BR_2026);
    expect(list.find((h) => h.date === '2026-06-04')!.bridgeSuggestion).toContain('sexta-feira');
  });

  it('deve traduzir tipos e manter tipos desconhecidos', () => {
    expect(typeLabel('Optional')).toBe('Facultativo');
    expect(typeLabel('Custom')).toBe('Custom');
  });

  it('deve ignorar registros sem data e listas nulas', () => {
    expect(mapHolidays(null)).toEqual([]);
    expect(mapHolidays([rawHoliday({ date: '' })])).toEqual([]);
  });

  it('deve mapear feriados prolongados ordenados e marcar os passados', () => {
    const list = mapLongWeekends(LONG_WEEKENDS_2026, '2026-04-19');
    expect(list.map((w) => w.startDate)).toEqual(['2026-01-01', '2026-04-18', '2026-12-25']);
    expect(list[0].isPast).toBe(true);
    expect(list[1].isPast).toBe(false);
    expect(list[1].label).toBe('18/04 a 21/04/2026');
    expect(list[1].bridgeDays).toEqual(['2026-04-20']);
  });

  it('deve agrupar feriados por mês', () => {
    const groups = groupByMonth(mapHolidays(BR_2026));
    expect(groups.map((g) => g.label)).toEqual(['Janeiro', 'Fevereiro', 'Abril', 'Junho', 'Julho', 'Setembro', 'Dezembro']);
    expect(groups[2].holidays).toHaveLength(2);
  });
});

describe('findNextHoliday', () => {
  const holidays = mapHolidays(BR_2026);

  it('deve encontrar o próximo feriado incluindo hoje', () => {
    const c = findNextHoliday(holidays, '2026-04-21')!;
    expect(c.holiday.localName).toBe('Dia de Tiradentes');
    expect(c.days).toBe(0);
    expect(c.label).toBe('É hoje!');
  });

  it('deve calcular dias restantes', () => {
    const c2 = findNextHoliday(holidays, '2026-09-06')!;
    expect(c2.label).toBe('Amanhã');
  });

  it('deve usar o ano seguinte quando o ano selecionado acabou', () => {
    const c = findNextHoliday(holidays, '2026-12-26', mapHolidays(BR_2027))!;
    expect(c.holiday.date).toBe('2027-01-01');
    expect(c.days).toBe(6);
    expect(c.label).toBe('Faltam 6 dias');
    expect(c.nextYear).toBe(true);
  });

  it('deve retornar null quando não há feriados futuros', () => {
    expect(findNextHoliday(holidays, '2026-12-26')).toBeNull();
  });
});

describe('países', () => {
  it('deve traduzir nomes de países para pt-BR e ordenar', () => {
    expect(countryLabel('US', 'United States')).toBe('Estados Unidos');
    const list = mapCountries([
      { countryCode: 'US', name: 'United States' },
      { countryCode: 'BR', name: 'Brazil' },
      { countryCode: 'DE', name: 'Germany' },
    ]);
    expect(list.map((c) => c.label)).toEqual(['Alemanha', 'Brasil', 'Estados Unidos']);
  });

  it('deve gerar emoji de bandeira', () => {
    expect(flagEmoji('BR')).toBe('🇧🇷');
    expect(flagEmoji('BRA')).toBe('🏳️');
  });
});
