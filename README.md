# Planejador de Feriados (`angular-holiday-planner`)

Planejador global de feriados e feriados prolongados em **Angular 22**, com interface em português. Escolha o país e o ano (padrão: Brasil 2026), veja a contagem regressiva para o próximo feriado, os feriados agrupados por mês com destaque para os que permitem “emenda”, os feriadões com os dias de emenda necessários e exporte um resumo em texto.

![Captura de tela do Planejador de Feriados](docs/screenshot.png)

## Funcionalidades

- **País e ano**: lista de países da Nager.Date com nomes traduzidos para pt-BR (`Intl.DisplayNames`), filtro de países por texto e seleção de ano (formulário reativo).
- **Contagem regressiva**: cartão com os dias até o próximo feriado; quando o ano selecionado já terminou, mostra o primeiro feriado do ano seguinte.
- **Calendário de feriados**: agrupado por mês, com dia da semana, nome local e internacional, tipos (nacional, bancário, facultativo…), feriados regionais com as subdivisões e destaque de emendas (feriados na terça ou quinta-feira).
- **Filtro de emendas**: botão para mostrar apenas os feriados que dão para emendar.
- **Feriados prolongados**: lista com período, quantidade de dias e indicação de emenda necessária (com as datas), marcando os que já passaram.
- **Indicadores**: total de feriados, feriados com emenda possível, regionais, feriadões e dias somados em feriadões.
- **Exportação de resumo**: copiar para a área de transferência ou baixar um arquivo `.txt` com feriados e feriadões.
- **Estados de interface**: carregamento com skeletons, erro com *Tentar novamente*, estado vazio, falha na lista de países e tolerância a falhas nos feriados prolongados.
- **Responsivo e acessível**: layout adaptável, rótulos nos campos e `aria-pressed` nos filtros.

## APIs públicas consumidas (sem chave de API)

- `GET https://date.nager.at/api/v3/AvailableCountries`
- `GET https://date.nager.at/api/v3/PublicHolidays/{ano}/{codigoPais}`
- `GET https://date.nager.at/api/v3/LongWeekend/{ano}/{codigoPais}`

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `@if`/`@for`, `inject()`, rota com lazy loading)
- **Reactive Forms** nos seletores de país e ano
- **TypeScript** em modo estrito e **SCSS**
- **HttpClient** (`provideHttpClient()`) com `forkJoin`
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── models/                 # Tipos das respostas da Nager.Date
├── pages/planner-page/     # Página principal (estado com Signals)
├── services/               # HolidayService
├── testing/                # Fixtures usadas nos testes
└── utils/                  # Datas, mapeadores, contagem regressiva e exportação
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
