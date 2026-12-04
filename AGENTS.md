---
Назва: AGENTS.md — контекст проєкту VetCrewStore
Опис: Канонічні інструкції для будь-якого AI-асистента в цьому репозиторії
---

# AGENTS.md — VetCrewStore

> **Спершу прочитай [PROJECT-CONTEXT.md](PROJECT-CONTEXT.md).** Там персональний
> шар: профіль і хостинг, сховище, свідомі відхилення, бюджет розмірів файлів
> та перелік автоматичних перевірок. Цей файл — коротка витримка для щоденної роботи.

## Що це

Інтернет-магазин мерчу **Vet Crew**: вітрина товарів на головній сторінці, каталог із фільтрами, сторінка товару з вибором розміру та кількості, обране, кошик та оформлення замовлення на сайті.
Чотири мови (`en` типова й без префікса, `uk`, `de`, `nl` — під префіксом), профіль `static`, серверного рантайму немає — ендпоінти пререндеряться у статичні файли.

## Архітектура

- **Фреймворк:** SvelteKit 3 + Svelte 5 (**виключно** руни), TypeScript 6, `@lucide/svelte`, `zod`, Node 24 LTS.
- **Стан:** класи-сервіси в `.svelte.ts` (`Settings`, `CartService`, `StandModeState`, `LogService`).
- **Сховище:** префікс `vetcrewstore_` для `localStorage`, `sessionStorage`, Cache API та IndexedDB. Origin спільний із сусідніми проєктами на `alik532ua.github.io`.
  Фасад — `src/lib/services/storage.ts`, включно з `storage.session`.
- **i18n:** власна реалізація в `src/lib/i18n`, не `svelte-i18n`. Паритет ключів
  тримає `npm run check:i18n`.
- **Валюти:** базова ціна в **USD**; орієнтовні еквіваленти в **EUR** та **UAH** показуються при наведенні або натисканні (`PriceTag.svelte` + `currency.ts`).
- **Замовлення:** валідація через `orderSchema` (`zod`) і онсайт-заглушка в `src/lib/services/orderService.ts` із локальною квитанцією (підготовлено під Firebase).
- **Маршрути:** мовний префікс — опційний параметр `[[lang=lang]]`.
  Розділи: `/`, `catalog`, `product/[slug]`, `favorites`, `cart`, `checkout`.
  `robots.txt`, `sitemap.xml` і `llms.txt` — пререндерні маршрути.
  Поза індексом — `beta-test-checklists`: перелік у `HIDDEN_ROUTES` (`src/lib/config.ts`).
- **Стилі:** глобальні в `app.css`, базові в `src/lib/styles/base.css`,
  скіни й теми — `src/lib/styles/skins/` і `src/lib/styles/themes/`.
- **Дані товарів:** TypeScript-файли в `src/lib/data/products/`.

## Локальні пастки

| Пастка                       | Що саме                                                                                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Порт dev-сервера — **5196**  | `.claude/launch.json` цього проєкту, зі `--strictPort`. Голий `npm run dev` бере 5173. Playwright піднімає власний `preview` на 5799, теж зі `--strictPort` |
| `base` виводиться з оточення | `vite.config.ts` читає `process.env.BASE_PATH ?? ''`. Не хардкодь шлях                                                                                      |
| Абсолютні URL — не з `base`  | `SITE_ORIGIN` + `SITE_BASE` із `src/lib/config.ts`. `paths.relative: false`, але константа лишається незалежною від локальної збірки                        |
| Аналітика GA4 у заглушці     | `GA_ID` у `src/lib/services/analytics.ts` встановлено як `GA_ID_PLACEHOLDER` (`G-XXXXXXXXXX`), доки не буде створено окремий GA4-ресурс магазину            |

## НЕ РОБИ

| Заборонено                                                               | Замість цього                                                  |
| ------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Svelte 4 API: `writable`, `readable`, `on:click`, `<slot>`, `export let` | `$state` / `$derived`, `onclick`, `{@render …}`, `$props()`    |
| `localStorage.clear()`                                                   | вибіркове видалення за префіксом — origin спільний із сусідами |
| Прямий `localStorage.getItem(...)`                                       | фасад `storage` із `#lib/services/storage.ts`                  |
| Посилання замовлення на зовнішні месенджери чи Google Forms              | онсайт-оформлення через `/checkout` та `orderService.ts`       |
| Хардкод текстів UI у шаблонах                                            | ключі i18n                                                     |
| Коміт без прогону перевірок                                              | спершу `npm run check` і `npm run lint`                        |

## Конвенції

- **`data-testid`:** обов'язковий для кожного інтерактивного елемента, шаблон
  `[scope-]<feature>-<role>-<type>` із суфіксами `-btn`, `-link`, `-input`,
  `-modal`, `-card`. Рантайм-перевірка — `tests/testids.spec.ts`.
- **Гарячі клавіші:** `T` тема, `L` меню мов, `Esc` закрити, `V`/`R` — службові жести (`src/lib/services/keyboard.ts`).
- **CSS:** BEM-lite (`.block__element--modifier`).
- **Іменування:** компоненти `PascalCase.svelte`, утиліти `camelCase.ts`, класи з рунами — `.svelte.ts`.
- **Доступність (WCAG 2.2 AA):** семантичний HTML, клавіатурна доступність,
  `aria-label` для кнопок-піктограм, підтримка `prefers-reduced-motion`,
  skip-link у `+layout.svelte`. Автоперевірка — `tests/a11y.spec.ts`.
- **Тести:** Vitest під `src/`, Playwright — **тринадцять** файлів у `tests/`
  (`a11y`, `beta-checklist`, `favorites`, `fluid-sizing`, `i18n`, `journey`, `qr-stand`,
  `scrollbar`, `skin-overrides`, `testids`, `toast`, `touch-targets`, `ui`). Playwright спершу робить
  `build`, тобто перевіряє **зібраний** сайт.
- **Вердикт `npm run lint` — це код виходу.** Скрипт це `npm run lint:format && npm run lint:code`.
- **У CI це два окремі кроки** (`lint:format` і `lint:code`), кожен із `if: !cancelled()`.

## Команди перевірки

```
npm run check           # svelte-check, має бути 0 помилок
npm run lint            # prettier --check + eslint, має бути 0 помилок
npm run check:discovery # чи раннери досі беруть усі 56 + 13 файлів перевірок
npm test                # юніт-інваріанти (Vitest)
npm run check:i18n      # паритет ключів у чотирьох мовах
npm run build           # збірка
npm run check:build     # гейт над build/
npm run check:bundle    # бюджет JS: код і каталог товарів окремими числами
npm run test:e2e        # Playwright проти зібраного сайту
```

## Карта проєктної документації

Канонічна документація — у `.private/docs/`:

- `adr/` — рішення з архітектури.
- `specs/` — специфікації та плани міграції (див. `0002-vetcrewstore-migration-plan.md`).
- `analysis/` — одноразові звіти та аудити.
- `notes/` — робочі замітки.
