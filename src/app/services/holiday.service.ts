import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import {
  CountryOption,
  Holiday,
  LongWeekend,
  RawCountry,
  RawHoliday,
  RawLongWeekend,
} from '../models/holiday.models';
import { mapCountries, mapHolidays, mapLongWeekends } from '../utils/holiday-mapper';

export const NAGER_API = 'https://date.nager.at/api/v3';

@Injectable({ providedIn: 'root' })
export class HolidayService {
  private readonly http = inject(HttpClient);

  getAvailableCountries(): Observable<CountryOption[]> {
    return this.http
      .get<RawCountry[]>(`${NAGER_API}/AvailableCountries`)
      .pipe(map((raw) => mapCountries(raw)));
  }

  getHolidays(year: number, countryCode: string): Observable<Holiday[]> {
    return this.http
      .get<RawHoliday[] | null>(`${NAGER_API}/PublicHolidays/${year}/${countryCode.toUpperCase()}`)
      .pipe(map((raw) => mapHolidays(raw)));
  }

  /** Feriados do ano seguinte, usados quando não há mais feriados no ano selecionado. */
  getNextYearHolidays(year: number, countryCode: string): Observable<Holiday[]> {
    return this.getHolidays(year + 1, countryCode).pipe(catchError(() => of([])));
  }

  getLongWeekends(year: number, countryCode: string, todayIso: string): Observable<LongWeekend[]> {
    return this.http
      .get<RawLongWeekend[] | null>(`${NAGER_API}/LongWeekend/${year}/${countryCode.toUpperCase()}`)
      .pipe(
        map((raw) => mapLongWeekends(raw, todayIso)),
        // Alguns países não têm dados de feriados prolongados; não deve quebrar a página.
        catchError(() => of([])),
      );
  }
}
