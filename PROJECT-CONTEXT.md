---
Назва: Персональний шар канону — VetCrewStore
Версія канону: v10
Оновлено: 2026-12-03
---

# PROJECT-CONTEXT

Персональний шар проєкту **VetCrewStore** (офіційний магазин мерчу **Vet Crew**).
Тут зібрані параметри середовища, сховища, свідомі відступи та межі розміру файлів.

---

## 1. Профіль і хостинг

| Параметр         | Значення                                                                                                                          |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Профіль          | **static** (`@sveltejs/adapter-static`)                                                                                           |
| Хостинг          | GitHub Pages, `https://alik532ua.github.io/VetCrewStore/` (власний домен можна підключити через `CUSTOM_DOMAIN` у `deploy.yml`)   |
| Fallback         | `404.html`                                                                                                                        |
| Base path        | Не хардкодиться. `vite.config.ts` читає `process.env.BASE_PATH`; workflow виводить `/VetCrewStore` при порожньому `CUSTOM_DOMAIN` |
| Абсолютні URL    | `SITE_ORIGIN` + `SITE_BASE` з `src/lib/config.ts`. `paths.relative: false`                                                        |
| Джерело контенту | TypeScript-файли каталогу в `src/lib/data/products/` та медіа у `static/images/products/`                                         |

## 1.1 Модель версіонування

- **Модель бампа**: `npm version <patch|minor|major> --no-git-tag-version`.
- **Впровадження версії**: `__APP_VERSION__` інжектується через Vite `define` з `package.json`.

## 2. Сховище

- **Префікс:** `vetcrewstore_` у production, `vetcrewstore-dev_` у development для `localStorage`, `sessionStorage`, Cache API та IndexedDB.
- **Фасад:** `src/lib/services/storage.ts`, включно з `storage.session`.
- **Ізоляція:** origin `alik532ua.github.io` спільний з іншими сайтами (`VetCrewGames`, `adoptananimal` тощо), тому `clear()` видаляє лише ключі з префіксом поточного середовища.

### Реєстр префіксів спільного origin

| Проєкт               | Production           | Development              |
| -------------------- | -------------------- | ------------------------ |
| VetCrewEmergency     | `vetcrewemergency_`  | `vetcrewemergency-dev_`  |
| VetCrewHospital      | `vetcrewhospital_`   | `vetcrewhospital-dev_`   |
| VetCrewMain          | `vetcrew_`           | `vetcrew-dev_`           |
| VetCrewGames         | `vetcrewgames_`      | `vetcrewgames-dev_`      |
| VetCrewStore         | `vetcrewstore_`      | `vetcrewstore-dev_`      |
| adoptananimal        | `adoptananimal_`     | `adoptananimal-dev_`     |
| as5.odesa.ua         | `as5_`               | `as5-dev_`               |
| teatralo4ka.odesa.ua | `teatralo4ka_`       | `teatralo4ka-dev_`       |
| DeviantBlaze         | `deviantblaze_`      | `deviantblaze-dev_`      |
| AudioRemote          | `audioremote_`       | `audioremote-dev_`       |
| Alik-family-tree     | `alik_tree_`         | `alik_tree-dev_`         |
| Alik-vs-Alex         | `alikvsalex_`        | `alikvsalex-dev_`        |
| islands-of-nonsense  | `islandsofnonsense_` | `islandsofnonsense-dev_` |
| MindStep             | `mindstep_`          | `mindstep-dev_`          |
| Slovko               | `slovko_`            | `slovko-dev_`            |
| DigitalWorkshop      | `digitalworkshop_`   | `digitalworkshop-dev_`   |
| CV                   | `cv-svelte_`         | `cv-svelte-dev_`         |
| SeatWise             | `seatwise_`          | `seatwise-dev_`          |
| HotPaste             | `hotpaste_`          | `hotpaste-dev_`          |

## 3. Обрані optional-файли

| Файл                | Застосовуємо | Причина                                                                  |
| ------------------- | ------------ | ------------------------------------------------------------------------ |
| I18N                | так          | чотири мови (`en`/`uk`/`de`/`nl`), `en` базова                           |
| DEPENDENCIES        | так          | `package.json` + Dependabot + audit-гейти                                |
| DEBUGGING           | так          | `LogService`; звіт копіюється кліком по версії або у модалці логів       |
| VERSIONING          | так          | версія у звіті логів і beta-чеклисті                                     |
| DOCUMENTATION       | так          | `.private/docs/` + цей файл                                              |
| DEPLOY-ENVIRONMENTS | так          | `BASE_PATH` / `SITE_ORIGIN` для GitHub Pages                             |
| HOTKEYS             | так          | `T`, `L`, `Esc`, `V`, `R`                                                |
| BETA-CHECKLIST      | так          | прихований маршрут `/beta-test-checklists` + `beta.test.ts`              |
| ANALYTICS           | так          | GA4 через `analytics.ts` із плейсхолдером `G-XXXXXXXXXX` до створення ID |
| AI-PROVIDERS        | ні           | немає звернень до LLM                                                    |
| CLOUD-DATABASE      | ні           | замовлення на етапі 1 обслуговує локальна заглушка `orderService.ts`     |

---

## 4. Архітектурні нотатки та свідомі відхилення

### 4.1 Google Analytics 4

У `src/lib/services/analytics.ts` стоїть плейсхолдер `GA_ID_PLACEHOLDER` (`G-XXXXXXXXXX`), щоб магазин не надсилав подій у сторонній ресурс до створення власного GA4 property.
Гарди (`dev`, `localhost`, `navigator.webdriver`) і E2E-блокування аналітики в `tests/fixtures.ts` збережені.

### 4.3 Мовні адреси: типова мова без префікса

`/` та `/catalog` — англійська (`en`), `/uk/...`, `/de/...`, `/nl/...` — інші локалі. Деталі — в [ADR 0001](.private/docs/adr/0001-default-locale-unprefixed.md).

### 4.15 Контроль розміру файлів (`OVERSIZED` ratchet)

| Файл                                   | Стеля | Межа | Причина                                                            |
| -------------------------------------- | ----: | ---: | ------------------------------------------------------------------ |
| `src/lib/components/ui/Minimap.svelte` |   381 |  300 | еталонний компонент мінімапи, зберігається як цілісний порт модуля |

`+layout.svelte` та всі нові й рефакторені компоненти (`CheckoutForm.svelte`, `CheckoutSummary.svelte`, `CheckoutReceipt.svelte`, `ProductCard.svelte`, `ProductCardMedia.svelte`, `ProductProfile.svelte`, `ProductSelectors.svelte`) вкладено в межу < 300 SLOC без додавання нового боргу в `OVERSIZED`.

### 4.16 Тема та скін за замовчуванням

Типова тема — `light-green`, типовий скін — `playful` (із підтримкою `dark`, `orange-purple`, `winter` і `modern`/`minimal`). Анти-FOUC скрипт у `src/app.html` читає theme/style/scrollbar keys із префіксом, переданим метаданими layout до першого кадру.
`light-dark()` не використовується свідомо: тема задається явним вибором користувача, а не лише системною схемою.

### 4.17 Заголовок на плашці в скіні `playful`

`--plate-title` у `playful.css` налаштовано під контраст кожної теми окремо (`light-green`, `dark`, `winter`), без єдиного літерала на всі палітри.
