import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NAGER_API } from '../../services/holiday.service';
import { BR_2026, BR_2027, LONG_WEEKENDS_2026 } from '../../testing/holiday-fixtures';
import { PlannerPageComponent } from './planner-page';

describe('PlannerPageComponent', () => {
  let fixture: ComponentFixture<PlannerPageComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlannerPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PlannerPageComponent);
  });

  afterEach(() => httpMock.verify());

  const el = () => fixture.nativeElement as HTMLElement;

  function flushInitial(holidays: object = BR_2026): void {
    fixture.detectChanges();
    httpMock.expectOne(`${NAGER_API}/AvailableCountries`).flush([
      { countryCode: 'BR', name: 'Brazil' },
      { countryCode: 'PT', name: 'Portugal' },
      { countryCode: 'JP', name: 'Japan' },
    ]);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2026/BR`).flush(holidays);
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2026/BR`).flush(LONG_WEEKENDS_2026);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2027/BR`).flush(BR_2027);
    fixture.detectChanges();
  }

  it('deve carregar Brasil 2026 por padrão com feriados e feriadões', () => {
    fixture.detectChanges();
    expect(el().textContent).toContain('Carregando feriados');
    flushInitial();
    const text = el().textContent ?? '';
    expect(text).toContain('Brasil · 2026');
    expect(text).toContain('Confraternização Universal');
    expect(text).toContain('Dia de Tiradentes');
    expect(el().querySelectorAll('.holiday').length).toBe(8);
    expect(el().querySelectorAll('.lw').length).toBe(3);
    expect(text).toContain('Precisa emendar');
  });

  it('deve mostrar a contagem regressiva para o próximo feriado', () => {
    flushInitial();
    const countdown = fixture.componentInstance.countdown();
    expect(countdown).not.toBeNull();
    expect(el().querySelector('.countdown')).not.toBeNull();
  });

  it('deve destacar feriados que dão para emendar e permitir filtrar', () => {
    flushInitial();
    expect(el().textContent).toContain('Emende a');
    const toggle = Array.from(el().querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Só os que dão para emendar'),
    )!;
    toggle.click();
    fixture.detectChanges();
    const visible = el().querySelectorAll('.holiday').length;
    expect(visible).toBe(fixture.componentInstance.bridgeCount());
    expect(visible).toBeLessThan(8);
  });

  it('deve trocar de país', () => {
    flushInitial();
    const select = el().querySelector<HTMLSelectElement>('select[formcontrolname="country"]')!;
    select.value = 'PT';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2026/PT`).flush([]);
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2026/PT`).flush([]);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2027/PT`).flush([]);
    fixture.detectChanges();
    expect(el().textContent).toContain('Portugal · 2026');
    expect(el().textContent).toContain('Nenhum feriado encontrado');
  });

  it('deve trocar de ano', () => {
    flushInitial();
    const select = el().querySelector<HTMLSelectElement>('select[formcontrolname="year"]')!;
    select.value = '2027';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2027/BR`).flush(BR_2027);
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2027/BR`).flush([]);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2028/BR`).flush([]);
    fixture.detectChanges();
    expect(el().textContent).toContain('Brasil · 2027');
    expect(el().querySelectorAll('.holiday').length).toBe(1);
  });

  it('deve filtrar a lista de países', () => {
    flushInitial();
    const input = el().querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'jap';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const options = Array.from(el().querySelectorAll<HTMLOptionElement>('select[formcontrolname="country"] option'));
    expect(options.map((o) => o.value)).toEqual(['JP']);
  });

  it('deve mostrar erro e permitir tentar novamente', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${NAGER_API}/AvailableCountries`).flush([]);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2026/BR`).flush('', { status: 500, statusText: 'x' });
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2026/BR`);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2027/BR`);
    fixture.detectChanges();
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar os feriados');

    el().querySelector<HTMLButtonElement>('.state--error .primary')!.click();
    fixture.detectChanges();
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2026/BR`).flush(BR_2026);
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2026/BR`).flush(LONG_WEEKENDS_2026);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2027/BR`).flush(BR_2027);
    fixture.detectChanges();
    expect(el().querySelector('.state--error')).toBeNull();
    expect(el().querySelectorAll('.holiday').length).toBe(8);
  });

  it('deve continuar quando feriados prolongados falham', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${NAGER_API}/AvailableCountries`).flush([]);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2026/BR`).flush(BR_2026);
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2026/BR`).flush('', { status: 404, statusText: 'x' });
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2027/BR`).flush(BR_2027);
    fixture.detectChanges();
    expect(el().textContent).toContain('Nenhum feriado prolongado encontrado');
    expect(el().querySelectorAll('.holiday').length).toBe(8);
  });

  it('deve tratar falha ao carregar países', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${NAGER_API}/AvailableCountries`).flush('', { status: 503, statusText: 'x' });
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2026/BR`).flush(BR_2026);
    httpMock.expectOne(`${NAGER_API}/LongWeekend/2026/BR`).flush([]);
    httpMock.expectOne(`${NAGER_API}/PublicHolidays/2027/BR`).flush([]);
    fixture.detectChanges();
    expect(el().textContent).toContain('Não foi possível carregar a lista de países.');
  });

  it('deve montar o texto de exportação', () => {
    flushInitial();
    const text = fixture.componentInstance.summaryText();
    expect(text).toContain('Feriados — Brasil 2026');
    expect(text).toContain('Natal');
  });
});
