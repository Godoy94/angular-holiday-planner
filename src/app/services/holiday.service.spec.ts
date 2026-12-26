import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CountryOption, Holiday, LongWeekend } from '../models/holiday.models';
import { BR_2026, LONG_WEEKENDS_2026 } from '../testing/holiday-fixtures';
import { HolidayService, NAGER_API } from './holiday.service';

describe('HolidayService', () => {
  let service: HolidayService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(HolidayService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('deve buscar países disponíveis com nomes em pt-BR', () => {
    let result: CountryOption[] = [];
    service.getAvailableCountries().subscribe((r) => (result = r));
    httpMock.expectOne(`${NAGER_API}/AvailableCountries`).flush([
      { countryCode: 'PT', name: 'Portugal' },
      { countryCode: 'BR', name: 'Brazil' },
    ]);
    expect(result.map((c) => c.label)).toEqual(['Brasil', 'Portugal']);
  });

  it('deve buscar feriados do ano e país', () => {
    let result: Holiday[] = [];
    service.getHolidays(2026, 'br').subscribe((r) => (result = r));
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2026/BR`).flush(BR_2026);
    expect(result).toHaveLength(8);
    expect(result[0].localName).toBe('Confraternização Universal');
  });

  it('deve tratar resposta nula de feriados como lista vazia', () => {
    let result: Holiday[] | null = null;
    service.getHolidays(2026, 'BR').subscribe((r) => (result = r));
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2026/BR`).flush(null);
    expect(result).toEqual([]);
  });

  it('deve buscar feriados prolongados', () => {
    let result: LongWeekend[] = [];
    service.getLongWeekends(2026, 'BR', '2026-06-01').subscribe((r) => (result = r));
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2026/BR`).flush(LONG_WEEKENDS_2026);
    expect(result).toHaveLength(3);
    expect(result[2].needBridgeDay).toBe(false);
  });

  it('deve retornar lista vazia quando feriados prolongados falham', () => {
    let result: LongWeekend[] | null = null;
    service.getLongWeekends(2026, 'BR', '2026-06-01').subscribe((r) => (result = r));
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2026/BR`).flush('', { status: 404, statusText: 'x' });
    expect(result).toEqual([]);
  });

  it('deve buscar o ano seguinte e tolerar falhas', () => {
    let result: Holiday[] | null = null;
    service.getNextYearHolidays(2026, 'BR').subscribe((r) => (result = r));
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2027/BR`).flush('', { status: 500, statusText: 'x' });
    expect(result).toEqual([]);
  });
});
