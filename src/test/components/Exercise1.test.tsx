import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Exercise1 from "@/components/Exercise1";

describe("<Exercise1 />", () => {
  it("renders the Range when provided data", () => {
    render(<Exercise1 data={{ min: 1, max: 10 }} />);

    expect(
      screen.getByRole("slider", { name: /minimum value/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: /maximum value/i }),
    ).toBeInTheDocument();
  });

  it("renders an alert on error", () => {
    render(<Exercise1 error="Failed to fetch normal range: 500" />);

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(/failed to fetch normal range/i);
  });

  it("supports keyboard navigation order (Back -> min label -> handles -> max label)", async () => {
    const user = userEvent.setup();
    render(<Exercise1 data={{ min: 1, max: 10 }} />);

    const back = screen.getByRole("button", {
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
});
