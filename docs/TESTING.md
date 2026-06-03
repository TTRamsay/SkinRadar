# Testing Strategy

## Stack

| Package | Framework | Environment |
|---------|-----------|-------------|
| Frontend | Vitest + @testing-library/react | jsdom |
| Backend  | Vitest | Node |

## Running tests

```bash
npm run test              # all packages
npm run test:frontend     # frontend only
npm run test:backend      # backend only

# Inside a package:
npm run test:watch        # watch mode
npm run test:ui           # Vitest UI (frontend only)
```

## Frontend test conventions

### File location

Tests live next to the source file they test:

```
src/lib/fmt.ts
src/lib/fmt.test.ts

src/components/skin/Change.tsx
src/components/skin/Change.test.tsx
```

### What to test

| Type | Test with | Example |
|------|-----------|---------|
| Pure utility functions | `it("returns X given Y")` | `fmt.ts`, `rng.ts` |
| React components | `render()` + `screen` queries | `Change.tsx`, `WearPill.tsx` |
| Custom hooks | `renderHook()` + `act()` | `useTweaks.ts` |
| Context-dependent components | Wrap in a `<AppContext.Provider value={...}>` with mock context | `MarketRow.tsx` |

### What NOT to test

- Internal implementation details (private variables, internal state)
- Styling / CSS (visual regression is better handled with Storybook or Playwright)
- The mock data generation itself (already covered by `rng.test.ts`)

### Component test pattern

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MyComponent } from "./MyComponent";

describe("MyComponent", () => {
  it("renders the label", () => {
    render(<MyComponent label="Hello" />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("calls onChange when clicked", async () => {
    const onChange = vi.fn();
    render(<MyComponent onChange={onChange} />);
    await userEvent.click(screen.getByRole("button"));
    expect(onChange).toHaveBeenCalledOnce();
  });
});
```

### Context-dependent component pattern

```tsx
import { AppContext } from "../../context/AppContext";
import type { AppContextValue } from "../../context/AppContext";

const mockCtx: AppContextValue = {
  view: "market",
  // ... fill required fields
  openDetail: vi.fn(),
  toggleTrack: vi.fn(),
  // ...
};

render(
  <AppContext.Provider value={mockCtx}>
    <MarketRow f={someSkinFamily} />
  </AppContext.Provider>
);
```

## Backend test conventions

### File location

```
src/config/catalog.ts
src/config/catalog.test.ts
```

### What to test

| Type | Test with |
|------|-----------|
| Config/catalog logic | Unit tests, no mocking needed |
| Pure service functions | Unit tests with vi.mock for HTTP clients |
| API routes | Supertest integration tests against an in-memory Express instance |

### Route integration test pattern

```ts
import request from "supertest";
import express from "express";
import { portfolioRouter } from "../routes/portfolio";

const app = express();
app.use(express.json());
app.use("/api/portfolio", portfolioRouter);

describe("GET /api/portfolio", () => {
  it("returns 200 with an array", async () => {
    const res = await request(app).get("/api/portfolio");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
```

### Mocking external services

Use `vi.mock` to avoid real HTTP calls:

```ts
vi.mock("../../services/steam", () => ({
  getSteamPrice: vi.fn().mockResolvedValue({ price: 100, volume: 5 }),
}));
```

## Coverage targets

| Package | Target |
|---------|--------|
| `lib/` utilities | 90%+ |
| React components | 60%+ (happy path + key interactions) |
| Backend services | 70%+ |
| Backend routes | 80%+ (all HTTP methods and error paths) |

Coverage reports are generated with `npm run test -- --coverage`.

## Adding tests for a new feature

When implementing any new feature:

1. **Pure functions first** — if you write a utility or service function, write its tests before the UI that calls it
2. **Happy path** — test that the feature works correctly for the primary use case
3. **Error path** — test what happens when input is invalid or the API fails
4. **Edge cases** — empty lists, zero values, very large numbers, boundary float values
