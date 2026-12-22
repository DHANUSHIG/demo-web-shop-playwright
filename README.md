# Demo Web Shop — Playwright & TypeScript Automation Framework

[![Playwright Tests](https://github.com/dhanush-ig/Demo_WebShop_Playwright_frameWork/actions/workflows/playwright.yml/badge.svg)](https://github.com/dhanush-ig/Demo_WebShop_Playwright_frameWork/actions)
![Playwright Version](https://img.shields.io/badge/playwright-v1.61.1-green.svg)
![TypeScript](https://img.shields.io/badge/typescript-strict-blue.svg)
![Docker](https://img.shields.io/badge/docker-ready-2496ED.svg)
![Node Version](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)

An end-to-end, cross-browser test automation framework built with **Playwright**, **TypeScript**, **Docker**, and **GitHub Actions** for the [Tricentis Demo Web Shop](https://demowebshop.tricentis.com/).

Designed around real-world QA engineering practices, this framework features a **Page Object Model (POM)**, **custom dependency-injection fixtures**, **worker-scoped account isolation for safe parallel execution**, **parameterized data-driven testing (DDT)**, **Pino structured runtime logging**, **environment-based secret management**, **Dockerized execution**, and a **containerized 3-browser CI/CD matrix** with a **unified merged HTML report**.

---

## Table of Contents

- [Project Objectives](#project-objectives)
- [Technology Stack](#technology-stack)
- [Framework Architecture & Folder Structure](#framework-architecture--folder-structure)
- [Features and Test Scenarios](#features-and-test-scenarios)
- [Cross-Browser & Parallel Execution](#cross-browser--parallel-execution)
- [Page Object Model Implementation](#page-object-model-implementation)
- [Configuration, Secrets & Test Data Management](#configuration-secrets--test-data-management)
- [Runtime Logging (Pino)](#runtime-logging-pino)
- [Installation and Prerequisites](#installation-and-prerequisites)
- [Test Execution Guide](#test-execution-guide)
- [Docker Execution Guide](#docker-execution-guide)
- [CI/CD Integration (GitHub Actions)](#cicd-integration-github-actions)
- [Reporting, Screenshots & Traces](#reporting-screenshots--traces)
- [Project Highlights for Recruiters](#project-highlights-for-recruiters)
- [Future Improvements Roadmap](#future-improvements-roadmap)

---

## Project Objectives

1. **Production-Style Quality Engineering:** Modular, maintainable automation framework built on POM, strict TypeScript configuration, decoupled business logic, and web-first auto-retrying assertions.
2. **True Parallel Cross-Browser Reliability:** Execute all **18 scenarios across Chromium, Firefox, and WebKit (54 total runs)** without server-side cart collisions using worker-scoped dynamic test accounts.
3. **Environment Parity with Docker:** Guarantee identical execution across local machines and GitHub Actions using the official Microsoft Playwright Docker image (`v1.61.1-noble`).
4. **Actionable Observability & Security:** Pair Playwright HTML reports, failure screenshots, and traces with **Pino** structured logs (with credential redaction) and zero hardcoded credentials.

---

## Technology Stack

| Layer | Tool / Technology | Purpose |
| :--- | :--- | :--- |
| **Core Framework** | [Playwright Test](https://playwright.dev/) (`1.61.1`) | Cross-browser end-to-end automation engine |
| **Language** | [TypeScript](https://www.typescriptlang.org/) (`strict: true`) | Compile-time safety and strongly typed POMs/fixtures |
| **Runtime** | Node.js (LTS `>=18`) | Execution platform |
| **Design Pattern** | Page Object Model + DI Fixtures | UI encapsulation, worker isolation, and lifecycle hooks |
| **Logging** | [Pino](https://github.com/pinojs/pino) (`^10.4.0`) + [pino-pretty](https://github.com/pinojs/pino-pretty) | Multi-stream structured NDJSON logging with secret redaction |
| **Containerization** | Docker & Docker Compose (`mcr.microsoft.com/playwright:v1.61.1-noble`) | Reproducible cross-browser runtime with mounted artifacts |
| **CI/CD** | GitHub Actions | Containerized 3-browser matrix, Secrets, nightly schedule & merged HTML report |

---

## Framework Architecture & Folder Structure

```text
Demo_WebShop_Playwright_frameWork/
├── .github/
│   └── workflows/
│       └── playwright.yml          # Containerized 3-browser matrix + merge-reports job
├── config/
│   └── ConfigReader.ts             # Zero-dependency .env loader & env-var getters
├── fixtures/
│   └── baseTest.ts                 # Custom fixtures: workerAccount, logger, login, POMs
├── logs/                           # Runtime NDJSON execution logs (gitignored)
├── pages/                          # Page Object Model classes
│   ├── AddTOCartPage.ts            # Cart add action & AJAX notification synchronization
│   ├── BillingPage.ts              # Billing address inputs & fresh-account dropdown handling
│   ├── CheckoutPage.ts             # Terms of Service checkbox, warning modal & checkout nav
│   ├── LoginPage.ts                # Login form locators and actions
│   ├── ProductDetailsPage.ts       # Product details navigation and verification
│   ├── RegisterPage.ts             # Registration form and validation error locators
│   ├── SearchPage.ts               # Search input, button, and result locators
│   └── ShoppingCartPage.ts         # Cart clearing, item removal, qty update & totals
├── testdata/
│   └── logindata.ts                # Strongly typed DDT dataset referencing config getters
├── tests/                          # 18 scenarios × 3 browsers = 54 automated executions
│   ├── Billing.spec.ts             # Billing address submission and accordion progression
│   ├── Checkout.spec.ts            # Checkout navigation & Terms of Service rejection modal
│   ├── EmptyShopingCart.spec.ts    # Full cart cleanup and empty-state assertion
│   ├── Login.spec.ts               # Positive smoke authentication test
│   ├── LoginDDT.spec.ts            # Parameterized DDT login suite (3 independent tests)
│   ├── Register.spec.ts            # Positive & negative registration validations (4 tests)
│   ├── Search.spec.ts              # Valid, invalid & empty-input alert dialog (3 tests)
│   ├── VerifyAddTocart.spec.ts     # Cart badge increment & subtotal recalculation (2 tests)
│   └── VerifyProductDetails.spec.ts # Product details verification
├── utils/
│   ├── Logger.ts                   # Pino multi-stream logger with credential redaction
│   └── RandomData.ts               # Random string and email generator
├── .dockerignore                   # Keeps Docker build context clean and secret-free
├── .env.example                    # Template for required environment variables
├── .gitignore                      # Excludes node_modules, reports, logs, .env
├── Dockerfile                      # Official Playwright v1.61.1-noble container image
├── docker-compose.yml              # One-command run with ipc: host, init & volume mounts
├── package.json                    # Dependencies and browser-specific npm scripts
├── playwright.config.ts            # Cross-browser projects, timeouts, blob/html reporter
└── tsconfig.json                   # TypeScript strict configuration
```

---

## Features and Test Scenarios

The suite contains **18 unique test cases across 9 spec files**, executed across **3 browsers** (**54 total runs**):

- **Authentication (`Login.spec.ts`, `LoginDDT.spec.ts`):** Smoke login plus parameterized DDT tests for valid, invalid, and empty credentials (each runs as an isolated Playwright test).
- **Registration (`Register.spec.ts`):** Unique-data registration, duplicate email rejection, password confirmation mismatch, and empty-form required-field validations.
- **Catalog Search (`Search.spec.ts`):** Existing product search, non-existent product search, and native browser alert dialog verification (`"Please enter some search keyword"`).
- **Product Details & Cart (`VerifyProductDetails.spec.ts`, `VerifyAddTocart.spec.ts`, `EmptyShopingCart.spec.ts`):** PDP details validation, cart count update, line subtotal/order total recalculation (`$100.00` → `$200.00`), and full cart cleanup.
- **Checkout & Billing (`Checkout.spec.ts`, `Billing.spec.ts`):** Checkout navigation, Terms of Service rejection modal validation, and billing/shipping accordion progression.

---

## Cross-Browser & Parallel Execution

Playwright distributes **individual tests** (`fullyParallel: true`) across parallel **worker processes** across **Chromium**, **Firefox**, and **WebKit**.

- **Solving Server-Side Cart Collisions:** Playwright isolates browser cookies/storage per test, but Demo Web Shop shares shopping carts per user account on the server. The `workerAccount` fixture in [`fixtures/baseTest.ts`](fixtures/baseTest.ts) registers **one unique account per worker** (`scope: 'worker'`) and reuses it across tests on that worker — enabling true parallel execution across all 3 browsers with zero collisions.
- **Concurrency Limits:** Configured with `workers: process.env.CI ? 2 : 3` to stay fast without overwhelming the public demo server.
- **Resilient Cross-Browser Sync:** `ShoppingCartPage.clearCart()` waits for either the empty-cart message or the update button before checking visibility (preventing a Firefox navigation race condition caught during parallel testing), and `workerAccount` uses a `15s` confirmation timeout (preventing a WebKit container render flake caught via Pino logs).

---

## Page Object Model Implementation

- Each class in `pages/` encapsulates **readonly locators** (preferring accessible `getByRole` / `getByText` and deterministic attributes) and **atomic action methods**.
- Business assertions stay in `tests/*.spec.ts` wherever practical.
- `fixtures/baseTest.ts` injects page objects, `login`, `workerAccount`, and a test-scoped `logger` via Playwright dependency injection.

---

## Configuration, Secrets & Test Data Management

- **No Hardcoded Credentials:** [`config/ConfigReader.ts`](config/ConfigReader.ts) loads `BASE_URL`, `VALID_EMAIL`, and `VALID_PASSWORD` from `process.env` (with a lightweight built-in `.env` loader for local runs). Lazy getters ensure tests that don't require pre-existing credentials (or `npx playwright test --list`) don't fail unnecessarily.
- **Safe Data-Driven Credentials:** [`testdata/logindata.ts`](testdata/logindata.ts) references `config.validEmail` and `config.validPassword` via getters alongside invalid/empty negative cases.
- **Local Setup:** Copy `.env.example` to `.env` (gitignored) and populate your Demo Web Shop test account credentials.
- **CI Setup:** Configure `VALID_EMAIL` and `VALID_PASSWORD` under **GitHub Repo → Settings → Secrets and variables → Actions** (and optionally `BASE_URL` as a Repository Variable).

---

## Runtime Logging (Pino)

Implemented in [`utils/Logger.ts`](utils/Logger.ts) and wired automatically in [`fixtures/baseTest.ts`](fixtures/baseTest.ts):

- **Dual Output:** `pino-pretty` formatted console logs locally, raw NDJSON stdout in CI/Docker, and persistent append-only file logs at `logs/test-execution.log`.
- **Automatic Context:** Tags every entry with `test`, `file`, `project` (`chromium`/`firefox`/`webkit`), `worker`, `event` (`TEST_START`, `AUTH_SUCCESS`, `TEST_PASSED`, `TEST_FAILED`), and `durationMs`.
- **Secret Redaction:** Automatically masks `password`, `confirmPassword`, `token`, and `authorization` as `***REDACTED***`.
- **Configurable Level:** Controlled via `LOG_LEVEL` (`debug` locally, `info` in CI/Docker).

---

## Installation and Prerequisites

- **Node.js** `>=18.x`, **npm**, **Git** (and **Docker Desktop** if running containerized)

```bash
git clone https://github.com/dhanush-ig/Demo_WebShop_Playwright_frameWork.git
cd Demo_WebShop_Playwright_frameWork

# Install dependencies
npm ci

# Install Chromium, Firefox, and WebKit binaries + OS dependencies
npx playwright install --with-deps

# Configure local environment variables
cp .env.example .env   # PowerShell: Copy-Item .env.example .env
# Then edit .env with your Demo Web Shop test account credentials
```

---

## Test Execution Guide

```bash
# Run all 54 tests across Chromium, Firefox, and WebKit in parallel
npm test

# Run a single browser project
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run explicitly with 3 parallel workers
npm run test:parallel

# Interactive UI / Headed mode
npm run test:ui
npm run test:headed

# Run a specific file or scenario
npx playwright test tests/Checkout.spec.ts
npx playwright test -g "Terms of service"

# Open the HTML report
npm run test:report
```

---

## Docker Execution Guide

Requires **Docker Desktop** running locally.

```bash
# Build the image (first time only; uses mcr.microsoft.com/playwright:v1.61.1-noble)
docker compose build

# Run all 54 tests (Chromium, Firefox, WebKit) inside Docker
docker compose up --abort-on-container-exit

# Run a single browser inside Docker
docker compose run --rm playwright npx playwright test --project=chromium
docker compose run --rm playwright npx playwright test --project=firefox
docker compose run --rm playwright npx playwright test --project=webkit

# Open the HTML report generated by Docker on your host machine
npm run test:report
```

`docker-compose.yml` mounts `./playwright-report`, `./test-results`, and `./logs` directly to your host machine and loads `.env` automatically if present.

---

## CI/CD Integration (GitHub Actions)

Defined in [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml):

- **Triggers:** `push` & `pull_request` (`main`, `master`, `ai-testing-improvement`), manual **`workflow_dispatch`**, and a nightly **`schedule`** (`0 2 * * *` UTC).
- **Containerized 3-Browser Matrix:** All 3 jobs (`chromium`, `firefox`, `webkit`) run **in parallel** inside `mcr.microsoft.com/playwright:v1.61.1-noble` (`--ipc=host --init`), eliminating per-run browser downloads and matching local Docker 1:1.
- **`fail-fast: false`:** All 3 browsers finish even if one fails.
- **Secrets Injection:** Passes `VALID_EMAIL` and `VALID_PASSWORD` from GitHub Actions Secrets.
- **Unified Merged HTML Report:** Each matrix job uploads a `blob-report-<browser>` artifact; the `merge-reports` job (`if: always()`) combines all 3 into a **single `playwright-report` artifact** alongside per-browser `execution-logs-<browser>` artifacts.

---

## Reporting, Screenshots & Traces

- **HTML Report:** Configured as `[['html', { open: 'never' }]]` locally and `[['blob'], ['list']]` when `USE_BLOB_REPORT=true` (GitHub Actions). Open with `npm run test:report`.
- **Failure Screenshots:** `screenshot: 'only-on-failure'` automatically attaches PNGs to failed tests inside the HTML report and `test-results/`.
- **Traces:** `trace: 'on-first-retry'` records full DOM/network timelines on CI retries. Inspect with:
  ```bash
  npx playwright show-trace test-results/<test-folder>/trace.zip
  ```

---

## Project Highlights for Recruiters

- **True Cross-Browser Parallelism:** 54 runs across Chromium, Firefox, and WebKit with worker-scoped dynamic account isolation to eliminate shared-state flakiness.
- **Zero Arbitrary Sleeps:** Relying strictly on Playwright web-first assertions and deterministic state waits.
- **Local ↔ CI Parity via Docker:** Official Playwright image matching exact locked version `1.61.1`, paired with `ipc: host` and `init: true`.
- **Enterprise CI/CD Reporting:** Parallel containerized browser matrix merged into one unified HTML report via Playwright's `blob` reporter and `merge-reports`.
- **Security & Observability:** Zero hardcoded credentials in source code, GitHub Secrets injection, and Pino NDJSON logging with automatic secret redaction.

---

## Future Improvements Roadmap

- [ ] **TypeScript & Lint CI Gate:** Add `typescript`, ESLint, and Prettier to `devDependencies` with a fast `lint` + `tsc --noEmit` job before browser runs.
- [ ] **Test Tagging Strategy:** Tag `@smoke` vs `@regression` so PRs run fast smoke checks while nightly runs execute the full 54-test suite.
- [ ] **Visual & Accessibility Checks:** Add `expect(page).toHaveScreenshot()` and `@axe-core/playwright` audits on key pages.
- [ ] **AI-Assisted Failure Triage:** Parse failed Pino logs and Playwright error contexts in CI to post concise root-cause summaries on Pull Requests.

---

## Author

Developed by **Dhanush I G** — Automation Test Engineer  
GitHub: [@dhanush-ig](https://github.com/dhanush-ig)
