import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Subscription, forkJoin } from 'rxjs';
import { CountryOption, Holiday, LongWeekend } from '../../models/holiday.models';
import { HolidayService } from '../../services/holiday.service';
import { formatDateBr, toIsoDate } from '../../utils/date-utils';
import { findNextHoliday, flagEmoji, groupByMonth } from '../../utils/holiday-mapper';
import { buildSummaryText, summaryFileName } from '../../utils/summary-export';

const DEFAULT_COUNTRY = 'BR';
const DEFAULT_YEAR = 2026;

@Component({
  selector: 'app-planner-page',
  imports: [ReactiveFormsModule],
  templateUrl: './planner-page.html',
  styleUrl: './planner-page.scss',
})
export class PlannerPageComponent implements OnInit {
  private readonly api = inject(HolidayService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  private countriesRequest?: Subscription;

  readonly todayIso = toIsoDate(new Date());
  readonly currentYear = new Date().getFullYear();
  readonly years = Array.from({ length: 8 }, (_, i) => this.currentYear - 2 + i);

  readonly form = this.fb.nonNullable.group({ country: DEFAULT_COUNTRY, year: DEFAULT_YEAR });

  readonly countries = signal<CountryOption[]>([]);
  readonly countriesError = signal<string | null>(null);
  readonly countryFilter = signal('');

  readonly selectedCountry = signal(DEFAULT_COUNTRY);
  readonly selectedYear = signal(DEFAULT_YEAR);

  readonly holidays = signal<Holiday[]>([]);
  readonly nextYearHolidays = signal<Holiday[]>([]);
  readonly longWeekends = signal<LongWeekend[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly exportMessage = signal<string | null>(null);
  readonly showOnlyBridge = signal(false);

  readonly filteredCountries = computed(() => {
    const term = this.countryFilter().trim().toLocaleLowerCase('pt-BR');
    const list = this.countries();
    if (!term) return list;
    return list.filter(
      (c) =>
        c.label.toLocaleLowerCase('pt-BR').includes(term) ||
        c.name.toLowerCase().includes(term) ||
        c.countryCode.toLowerCase() === term,
    );
  });

  readonly countryName = computed(() => {
    const code = this.selectedCountry();
    return this.countries().find((c) => c.countryCode === code)?.label ?? code;
  });
  readonly countryFlag = computed(() => flagEmoji(this.selectedCountry()));

  readonly visibleHolidays = computed(() =>
    this.showOnlyBridge() ? this.holidays().filter((h) => h.bridgeSuggestion) : this.holidays(),
  );
  readonly months = computed(() => groupByMonth(this.visibleHolidays()));
  readonly bridgeCount = computed(() => this.holidays().filter((h) => h.bridgeSuggestion).length);
  readonly regionalCount = computed(() => this.holidays().filter((h) => !h.global).length);
  readonly longWeekendDays = computed(() => this.longWeekends().reduce((s, w) => s + w.dayCount, 0));

  readonly countdown = computed(() =>
    findNextHoliday(this.holidays(), this.todayIso, this.nextYearHolidays()),
  );
  readonly isViewingCurrentPeriod = computed(
    () => this.selectedYear() === this.currentYear || this.selectedYear() === this.currentYear + 1,
  );

  readonly formatDateBr = formatDateBr;
  readonly flagEmoji = flagEmoji;

  ngOnInit(): void {
    this.loadCountries();
    this.load();
  }

  loadCountries(): void {
    this.countriesError.set(null);
    this.countriesRequest?.unsubscribe();
    this.countriesRequest = this.api
      .getAvailableCountries()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => this.countries.set(list),
        error: () => {
          this.countries.set([{ countryCode: 'BR', name: 'Brazil', label: 'Brasil' }]);
          this.countriesError.set('Não foi possível carregar a lista de países.');
        },
      });
  }

  load(): void {
    const { country, year } = this.form.getRawValue();
    const yearNumber = Number(year);
    this.selectedCountry.set(country);
    this.selectedYear.set(yearNumber);
    this.loading.set(true);
    this.error.set(null);
    this.exportMessage.set(null);
    this.request?.unsubscribe();
    this.request = forkJoin({
      holidays: this.api.getHolidays(yearNumber, country),
      longWeekends: this.api.getLongWeekends(yearNumber, country, this.todayIso),
      nextYear: this.api.getNextYearHolidays(yearNumber, country),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ holidays, longWeekends, nextYear }) => {
          this.holidays.set(holidays);
          this.longWeekends.set(longWeekends);
          this.nextYearHolidays.set(nextYear);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.holidays.set([]);
          this.longWeekends.set([]);
          this.nextYearHolidays.set([]);
          this.error.set(
            `Não foi possível carregar os feriados de ${country} em ${yearNumber}. Verifique sua conexão e tente novamente.`,
          );
        },
      });
  }

  onCountryFilter(event: Event): void {
    this.countryFilter.set((event.target as HTMLInputElement).value);
  }

  toggleBridgeOnly(): void {
    this.showOnlyBridge.update((v) => !v);
  }

  summaryText(): string {
    return buildSummaryText({
      countryLabel: this.countryName(),
      year: this.selectedYear(),
      holidays: this.holidays(),
      longWeekends: this.longWeekends(),
    });
  }

  async copySummary(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.summaryText());
      this.exportMessage.set('Resumo copiado para a área de transferência.');
    } catch {
      this.exportMessage.set('Não foi possível copiar. Use o botão de download.');
    }
  }

  downloadSummary(): void {
    const blob = new Blob([this.summaryText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = summaryFileName(this.selectedCountry(), this.selectedYear());
    link.click();
    URL.revokeObjectURL(url);
    this.exportMessage.set(`Arquivo ${link.download} gerado.`);
  }
}
