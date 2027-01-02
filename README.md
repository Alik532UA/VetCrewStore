# VetCrewStore

Офіційний інтернет-магазин мерчу **Vet Crew**: футболка та світшот з авторським принтом «Butterfly», каталог товарів, картки товарів, обране, кошик та оформлення замовлення на сайті.

Чотири мови — `en` (типова, без префікса), `uk`, `de`, `nl` (під префіксом).
Чому типова без префікса — [ADR 0001](.private/docs/adr/0001-default-locale-unprefixed.md).

Основна валюта вітрини та кошика — **USD**; при наведенні або натисканні на ціну відображаються орієнтовні еквіваленти в **EUR** та **UAH**. Замовлення оформлюється повністю на сайті (етап 1 — локальна заглушка `orderService.ts` із квитанцією в браузері, підготовлена під інтеграцію з Firebase).

## Швидкий старт

```bash
npm ci
```

```bash
npm run dev
```

⚠️ Голий `npm run dev` бере типовий порт Vite **5173**, спільний з рештою
проєктів у сусідніх теках: якщо на ньому вже щось висить, у браузері відкриється
чужий сайт. Конфігурація `.claude/launch.json` тому тримає dev-сервер на
**5196** зі `--strictPort`. Тестів це не стосується: Playwright піднімає власний
`preview` на 5799, теж зі `--strictPort`.

## Команди

| Команда                   | Що робить                                          |
| ------------------------- | -------------------------------------------------- |
| `npm run dev`             | dev-сервер                                         |
| `npm run check`           | `svelte-check` — має бути 0 помилок                |
| `npm run lint`            | `prettier --check` + ESLint (у CI — двома кроками) |
| `npm run format`          | форматування                                       |
| `npm test`                | юніт-інваріанти (Vitest)                           |
| `npm run check:i18n`      | паритет ключів у чотирьох мовах                    |
| `npm run build`           | збірка в `build/`                                  |
| `npm run check:build`     | гейт над зібраним виводом                          |
| `npm run check:bundle`    | бюджет JS: код і каталог товарів окремими числами  |
| `npm run check:discovery` | чи раннери досі беруть усі файли перевірок         |
| `npm run test:e2e`        | Playwright проти **зібраного** сайту               |

## Як усе влаштоване

- **Стек:** SvelteKit 3 + Svelte 5 (виключно руни), TypeScript 6, `adapter-static` 4, `@lucide/svelte`, `zod`, Node 24 LTS.
- **Маршрути:** мовний префікс — опційний параметр `[[lang=lang]]`. Розділи:
  `/` (вітрина з 2 флагманськими товарами), `catalog`, `product/[slug]`,
  `favorites`, `cart`, `checkout` (плюс прихований `beta-test-checklists`).
  `robots.txt`, `sitemap.xml` і `llms.txt` пререндеряться як статичні маршрути.
- **Стан:** класи-сервіси в `.svelte.ts` (`settings`, `cart`, `standMode`, `scrollbar`, `logService`).
- **Сховище:** фасад `src/lib/services/storage.ts`, префікс `vetcrewstore_`.
- **i18n:** власна реалізація в `src/lib/i18n` (не `svelte-i18n`).
- **Стилі:** `app.css`, базові в `src/lib/styles/base.css`, скіни (`modern`, `minimal`, `playful`) й 4 теми (`light-green`, `dark`, `orange-purple`, `winter`).
- **Дані товарів:** TypeScript-файли в `src/lib/data/products/`.

## Тести

Набори Playwright лежать у `tests/`, перелік — в [AGENTS.md](AGENTS.md), де його
тримає інваріант `src/docs-numbers.test.ts`. Усі йдуть проти зібраного сайту:
`test:e2e` спершу робить `build`, бо частину дефектів видно лише там.

Доступність тримається на рівні WCAG 2.2 AA і перевіряється автоматично
(`tests/a11y.spec.ts`).

## Деплой і адреса

| Адреса                                      | Роль                                                                                                        |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `https://alik532ua.github.io/VetCrewStore/` | **Бойова адреса (GitHub Pages).** На неї ведуть `canonical`, `og:url`, `hreflang` і `<loc>` у `sitemap.xml` |

Адресу вирішує рядок `CUSTOM_DOMAIN` у [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): порожній — `SITE_ORIGIN` + `/VetCrewStore`; заповнений — власний домен у корені без префікса. `base` ніде не хардкодиться: `vite.config.ts` читає `process.env.BASE_PATH ?? ''`.

## Стандарти

Загальні правила — у пакеті [`sveltekit-canon/selection_criteria/archive/v9`](../../sveltekit-canon/selection_criteria/archive/v9/README.md).
Специфіка цього проєкту — в [PROJECT-CONTEXT.md](PROJECT-CONTEXT.md).
Інструкції для AI-асистентів — в [AGENTS.md](AGENTS.md).
Внутрішня документація — `.private/docs/` (`adr/`, `specs/`, `analysis/`, `notes/`).
