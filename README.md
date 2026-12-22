# kumparan — QA Engineer Skill Test

Repository ini berisi hasil pengerjaan **QA Engineer Skill Test** untuk `kumparan.com` (Desktop & Mobile Web) serta pengujian API GraphQL menggunakan **Playwright with TypeScript**.

## Deliverables
- **Task 1 — Test Cases & Risk Analysis:** `docs/kumparan-qa-test-cases.xlsx` *(Google Sheets / Excel berisi Test Plan, Risk Matrix, 13 Test Cases Desktop & Mobile, dan Bug Reports termasuk BUG-001: Comment input horizontal overflow).*
- **Task 2 — Playwright Website Test (Desktop & Mobile):** `tests/ui/kumparan.spec.ts` dengan Page Object Model (`src/pages/`) dan custom fixture (`src/fixtures/test.fixture.ts`).
- **Task 3 — Playwright Agent:** `docs/playwright-agent-prompts.md` (prompt/instruksi dan catatan review manusia) serta `tests/agent/kumparan-agent.spec.ts`.
- **Task 4 — Playwright GraphQL API Test:** `tests/api/graphql.spec.ts` menggunakan `GraphQLClient` (`src/api/graphql.client.ts`) dengan endpoint `[https://graphqlzero.almansi.me/api](https://graphqlzero.almansi.me/api)`.

## Project Structure
```text
├── docs/
│   ├── kumparan-qa-test-cases.xlsx
│   └── playwright-agent-prompts.md
├── src/
│   ├── api/
│   │   └── graphql.client.ts
│   ├── fixtures/
│   │   └── test.fixture.ts
│   └── pages/
│       ├── article.page.ts
│       ├── home.page.ts
│       └── login.page.ts
├── tests/
│   ├── agent/
│   │   └── kumparan-agent.spec.ts
│   ├── api/
│   │   └── graphql.spec.ts
│   └── ui/
│       └── kumparan.spec.ts
├── playwright.config.ts
└── README.md
```

## How to Run
```bash
# Install dependencies
npm install

# Run GraphQL API tests (Task 4)
npx playwright test --project=api

# Run Desktop & Mobile Web UI + Agent tests (Task 2 & Task 3)
npx playwright test --project=desktop --project=mobile

# Run all tests
npx playwright test

# Open HTML report
npx playwright show-report
```

## Latest Execution Results
- **API (`--project=api`):** `7 passed (1.3s)`
- **UI (`--project=desktop --project=mobile`):** `8 passed (10.6s)`
- **Agent (`tests/agent/kumparan-agent.spec.ts`):** `6 passed` *(3 desktop + 3 mobile — sesuaikan waktu eksekusi setelah run ulang)*

## Test Strategy & Architecture
- **Locator Strategy:** `testIdAttribute: 'data-qa-id'` diaktifkan pada `playwright.config.ts`. Prioritas locator: `data-qa-id` (`getByTestId`) → accessible roles/labels (`getByRole`, `getByPlaceholder`) → fallback CSS/URL pattern yang stabil.
- **Desktop vs Mobile Handling:** Menggunakan Playwright `projects` (`desktop` 1440×900 & `mobile` `Pixel 7`). Karena navigasi `m.kumparan.com` menyembunyikan tombol login di dalam menu kiri atas, `HomePage.openLoginModal()` menangani perbedaan layout tersebut dengan aman.
- **Parallel Execution & Isolation:** `fullyParallel: true` dengan `workers: 2` agar tidak membebani situs production maupun terkena rate limit. Setiap test memakai context browser terisolasi dan custom fixture (`src/fixtures/test.fixture.ts`).
- **Timeouts, Retries & Flaky Test Handling:**
  - `timeout: 60_000`, `actionTimeout: 15_000`, `navigationTimeout: 30_000`.
  - `retries: process.env.CI ? 2 : 0` untuk memisahkan kegagalan transient dari bug nyata.
  - Tanpa `waitForTimeout`; mengandalkan Playwright auto-waiting dan web-first assertions.
  - Artifact debugging otomatis: `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`.
- **Production Safety & Security Gate (Assumptions):**
  - Tidak ada submit komentar atau laporan berita yang dikirim ke server production.
  - Halaman login production (`[kumparan.com/login](https://kumparan.com/login)` / `[m.kumparan.com/login](https://m.kumparan.com/login)`) dilindungi oleh **Cloudflare Turnstile CAPTCHA** sehingga tombol `Masuk` (`data-qa-id="btn-save"`) berstatus `disabled` hingga verifikasi selesai; automation tidak melakukan bypass CAPTCHA dan memvalidasi status proteksi tersebut.
- **Data Cleanup:** API test menggunakan GraphQL variables dan endpoint sandbox (`GraphQLZero`) yang tidak meninggalkan state permanen. UI test bersifat read-only terhadap data production.