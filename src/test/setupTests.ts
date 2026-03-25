import "@testing-library/jest-dom";

// JSDOM may not provide PointerEvent; Range drag logic depends on it.
if (!globalThis.PointerEvent) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).PointerEvent = MouseEvent as any;
}

const routerPushMock = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: routerPushMock,
    replace: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
    refresh: jest.fn(),
  }),
}));

// Expose for tests that need to assert navigation.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(globalThis as any).__routerPushMock = routerPushMock;

