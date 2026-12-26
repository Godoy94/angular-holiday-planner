import { Holiday, LongWeekend } from '../models/holiday.models';
import { formatDateBr } from './date-utils';

export interface SummaryInput {
  countryLabel: string;
  year: number;
  holidays: Holiday[];
  longWeekends: LongWeekend[];
}

/** Monta um resumo em texto simples (pt-BR) para copiar ou baixar. */
export function buildSummaryText({ countryLabel, year, holidays, longWeekends }: SummaryInput): string {
  const lines: string[] = [];
  lines.push(`Feriados — ${countryLabel} ${year}`);
  lines.push('='.repeat(lines[0].length));
  lines.push('');
  lines.push(`Total de feriados: ${holidays.length}`);
  lines.push(`Feriados prolongados: ${longWeekends.length}`);
  lines.push('');
  lines.push('FERIADOS');
  if (!holidays.length) lines.push('- Nenhum feriado encontrado.');
  for (const h of holidays) {
    const scope = h.global ? '' : ` [regional: ${h.counties.join(', ')}]`;
    const bridge = h.bridgeSuggestion ? ' (dá para emendar)' : '';
    lines.push(`- ${formatDateBr(h.date)} (${h.weekdayLabel}): ${h.localName}${scope}${bridge}`);
  }
  lines.push('');
  lines.push('FERIADOS PROLONGADOS');
  if (!longWeekends.length) lines.push('- Nenhum feriado prolongado encontrado.');
  for (const w of longWeekends) {
    const bridge = w.needBridgeDay
      ? ` — emenda em ${w.bridgeDays.map(formatDateBr).join(', ')}`
      : '';
    lines.push(`- ${w.label}: ${w.dayCount} dias${bridge}`);
  }
  lines.push('');
  lines.push('Fonte: Nager.Date (https://date.nager.at)');
  return lines.join('\n');
}

export function summaryFileName(countryCode: string, year: number): string {
  return `feriados-${countryCode.toLowerCase()}-${year}.txt`;
}
