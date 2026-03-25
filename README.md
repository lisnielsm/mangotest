# Mango Test – Range Component (Next.js)

This project is a Next.js (TypeScript) app that implements a **custom dual-handle Range slider** (no HTML5 `<input type="range">`) in two modes:

- **Exercise 1 (Normal range)**: select a min/max within an axis (`min..max`), with inline editable labels.
- **Exercise 2 (Fixed options)**: select a min/max constrained to a discrete list of allowed values.

The solution prioritizes **clean structure**, **keyboard accessibility**, and a realistic **mocked HTTP layer** via Next.js API routes.

---

## Routes

- **Home**: `http://localhost:8080/`
- **Exercise 1**: `http://localhost:8080/exercise1`
- **Exercise 2**: `http://localhost:8080/exercise2`

---

## How to run

### Install

```bash
npm install
```

### Dev server (port 8080)

```bash
npm run dev
```

---

## Screenshots

### Main Page

![Main](docs/screenshots/main.png)

### Exercise 1

![Exercise 1](docs/screenshots/exercise1.png)

### Exercise 2

![Exercise 2](docs/screenshots/exercise2.png)

## Mocked HTTP services (API routes)

This project uses internal API routes to meet the “mocked http service” requirement.

- **Normal axis values**
  - `GET /api/range/normal`
  - Response example: `{ "min": 1, "max": 100 }`

- **Fixed discrete values**
  - `GET /api/range/fixed`
  - Response example: `{ "rangeValues": [1.99, 5.99, 10.99, 30.99, 50.99, 70.99] }`

Client-side data fetching lives inside the `Exercise1` / `Exercise2` components.

---

## Component overview

### `Range` component

Location: `src/components/Range/Range.tsx`

Supports:

- **Drag** interaction via pointer events (`pointerdown/move/up`) with a custom track/handles.
- **Min/Max never cross** (clamped constraints).
- **Normal mode**:
  - Editable **min/max labels** (inline input on activation).
  - Drag snaps to an inferred step (integers use step `1`, decimals use `0.01`).
- **Fixed mode**:
  - Values snap to the **nearest allowed option**.
  - Labels are **display-only** (not editable).

### Layout

Labels are rendered **on the sides of the track** (min left, max right), matching the reference layout.

---

## Keyboard accessibility

The UI is designed to be usable **without a mouse**:

- Use **Tab** to focus interactive elements (labels and both handles).
- **Handles** use `role="slider"` and expose:
  - `aria-valuemin`, `aria-valuemax`, `aria-valuenow`
  - `aria-label` for min/max handles
- When a handle is focused:
  - **Left/Right arrows** adjust the value (or move across discrete options).
  - **Home/End** jump to the allowed extremes (respecting “no crossing”).
- When a **Normal-mode label** is in edit mode (input focused):
  - **ArrowUp/ArrowDown** increment/decrement by `1`
  - values are prevented from going negative in the input UI
  - final commit is clamped so min/max constraints remain valid

---

## Project structure (high level)

- `src/app/…`
  - `exercise1/page.tsx`, `exercise2/page.tsx`: simple pages that only render components.
  - `api/range/*`: mocked HTTP endpoints.
- `src/components/Exercise1.tsx`, `src/components/Exercise2.tsx`
  - contain fetch + loading/error state and render `<Range />`
- `src/components/Range/*`
  - slider implementation + labels + handle
- `src/test/**`
  - all test files live here (mirrors app structure for readability)
- `src/services/rangeService.ts`
  - fetch wrappers for the API routes
- `src/lib/rangeMath.ts`
  - small pure helpers (clamp/snap/indexing)

---

## Scripts

- `npm run dev` – start Next dev server on port `8080`
- `npm run build` – production build
- `npm run start` – start production server on port `8080`
- `npm run typecheck` – TypeScript type check
- `npm run lint` – ESLint (Next core rules + TypeScript + a11y)
- `npm run test` – run unit/component tests (Jest + Testing Library)
- `npm run test:watch` – run tests in watch mode
- `npm run test:coverage` – run tests with coverage report

---

## Notes

- ESLint is configured via `.eslintrc.json` using:
  - `next/core-web-vitals`
  - `@typescript-eslint/recommended`
  - `jsx-a11y/recommended`
