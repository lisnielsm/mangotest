import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Exercise2 from "@/components/Exercise2";

describe("<Exercise2 />", () => {
  it("renders the Range when provided data", async () => {
    render(<Exercise2 data={{ rangeValues: [1.99, 5.99, 10.99] }} />);

    expect(
      await screen.findByRole("slider", { name: /minimum value/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: /maximum value/i }),
    ).toBeInTheDocument();
  });

  it("renders an alert on error", () => {
    render(<Exercise2 error="Failed to fetch fixed range: 404" />);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(/failed to fetch fixed range/i);
  });

  it("supports keyboard navigation order (Back -> handles) in fixed mode", async () => {
    const user = userEvent.setup();
    render(<Exercise2 data={{ rangeValues: [1.99, 5.99, 10.99] }} />);

    const back = screen.getByRole("button", {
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
});
