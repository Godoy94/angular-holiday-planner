import { LONG_WEEKENDS_2026, BR_2026 } from '../testing/holiday-fixtures';
import { mapHolidays, mapLongWeekends } from './holiday-mapper';
import { buildSummaryText, summaryFileName } from './summary-export';

describe('summary-export', () => {
  const text = buildSummaryText({
    countryLabel: 'Brasil',
    year: 2026,
    holidays: mapHolidays(BR_2026),
    longWeekends: mapLongWeekends(LONG_WEEKENDS_2026, '2026-01-01'),
  });

  it('deve incluir cabeçalho, totais e fonte', () => {
    expect(text).toContain('Feriados — Brasil 2026');
    expect(text).toContain('Total de feriados: 8');
    expect(text).toContain('Feriados prolongados: 3');
    expect(text).toContain('Fonte: Nager.Date');
  });

  it('deve listar feriados com data, dia da semana e marcações', () => {
    expect(text).toContain('- 21/04/2026 (terça-feira): Dia de Tiradentes (dá para emendar)');
    expect(text).toContain('[regional: BR-SP]');
    expect(text).toContain('- 18/04 a 21/04/2026: 4 dias — emenda em 20/04/2026');
  });

  it('deve indicar quando não há dados', () => {
    const empty = buildSummaryText({ countryLabel: 'Brasil', year: 2026, holidays: [], longWeekends: [] });
    expect(empty).toContain('- Nenhum feriado encontrado.');
    expect(empty).toContain('- Nenhum feriado prolongado encontrado.');
  });

  it('deve gerar nome de arquivo', () => {
    expect(summaryFileName('BR', 2026)).toBe('feriados-br-2026.txt');
  });
});
