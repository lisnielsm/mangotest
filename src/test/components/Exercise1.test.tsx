import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Exercise1 from "@/components/Exercise1";

describe("<Exercise1 />", () => {
  afterEach(() => {
    // @ts-expect-error - test-only global mutation
    global.fetch = undefined;
  });

  it("shows loading state initially", () => {
    // never resolves
    global.fetch = jest.fn(() => new Promise(() => {}));

    render(<Exercise1 />);
    expect(screen.getByText(/loading\.\.\./i)).toBeInTheDocument();
  });

  it("renders the Range when service succeeds", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ min: 1, max: 10 }),
    });

    render(<Exercise1 />);

    // Wait for slider to appear
    expect(
      await screen.findByRole("slider", { name: /minimum value/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: /maximum value/i }),
    ).toBeInTheDocument();
  });

  it("renders an alert on error", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    render(<Exercise1 />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/failed to fetch normal range/i);
  });

  it("renders Unknown error when a non-Error is thrown", async () => {
    // Rejecting with a non-Error hits the fallback path.
    global.fetch = jest.fn().mockRejectedValue("boom");

    render(<Exercise1 />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/unknown error/i);
  });

  it("supports keyboard navigation order (Back -> min label -> handles -> max label)", async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ min: 1, max: 10 }),
    });

    render(<Exercise1 />);

    const back = await screen.findByRole("button", {
      name: /back to home page/i,
    });
    expect(back).toBeInTheDocument();

    // DOM order is: BackButton -> left label -> track handles (min/max) -> right label
    await user.tab();
    expect(back).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole("button", { name: /minimum value/i }),
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole("slider", { name: /minimum value/i }),
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole("slider", { name: /maximum value/i }),
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole("button", { name: /maximum value/i }),
    ).toHaveFocus();
  });

  it("does not set state after unmount (cancelled request)", async () => {
    let resolve: (v: unknown) => void;
    const p = new Promise((r) => {
      resolve = r;
    });

    // @ts-expect-error - test-only global mock
    global.fetch = jest.fn(() => p);

    const { unmount } = render(<Exercise1 />);
    unmount();

    // Resolve after unmount (should hit cancelled early-return)
    // @ts-expect-error - resolve is assigned in constructor
    resolve({
      ok: true,
      status: 200,
      json: async () => ({ min: 1, max: 10 }),
    });
  });
});
