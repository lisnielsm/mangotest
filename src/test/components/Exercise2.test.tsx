import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Exercise2 from "@/components/Exercise2";

describe("<Exercise2 />", () => {
  afterEach(() => {
    // @ts-expect-error - test-only global mutation
    global.fetch = undefined;
  });

  it("shows loading state initially", () => {
    // never resolves
    global.fetch = jest.fn(() => new Promise(() => {}));

    render(<Exercise2 />);
    expect(screen.getByText(/loading\.\.\./i)).toBeInTheDocument();
  });

  it("renders the Range when service succeeds", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ rangeValues: [1.99, 5.99, 10.99] }),
    });

    render(<Exercise2 />);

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
      status: 404,
      json: async () => ({}),
    });

    render(<Exercise2 />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/failed to fetch fixed range/i);
  });

  it("renders Unknown error when a non-Error is thrown", async () => {
    global.fetch = jest.fn().mockRejectedValue({ not: "an error" });

    render(<Exercise2 />);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/unknown error/i);
  });

  it("supports keyboard navigation order (Back -> handles) in fixed mode", async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ rangeValues: [1.99, 5.99, 10.99] }),
    });

    render(<Exercise2 />);

    const back = await screen.findByRole("button", {
      name: /back to home page/i,
    });
    expect(back).toBeInTheDocument();

    // In fixed mode, side labels are not focusable (divs), so tab order: BackButton -> Minimum slider -> Maximum slider
    await user.tab();
    expect(back).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole("slider", { name: /minimum value/i }),
    ).toHaveFocus();

    await user.tab();
    expect(
      screen.getByRole("slider", { name: /maximum value/i }),
    ).toHaveFocus();
  });

  it("does not set state after unmount (cancelled request)", async () => {
    let resolve: (v: unknown) => void;
    const p = new Promise((r) => {
      resolve = r;
    });

    // @ts-expect-error - test-only global mock
    global.fetch = jest.fn(() => p);

    const { unmount } = render(<Exercise2 />);
    unmount();

    // Resolve after unmount (should hit cancelled early-return)
    // @ts-expect-error - resolve is assigned in constructor
    resolve({
      ok: true,
      status: 200,
      json: async () => ({ rangeValues: [1, 2, 3] }),
    });
  });
});
