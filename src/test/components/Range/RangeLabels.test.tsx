import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Range from "@/components/Range/Range";

describe("Range labels (normal mode)", () => {
  it("opens an input when clicking the min label and commits with Enter", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={1} axisMax={100} />);

    const minLabelButton = screen.getByRole("button", { name: /minimum value/i });
    await user.click(minLabelButton);

    const input = screen.getByRole("textbox", { name: /minimum value/i });
    await user.clear(input);
    await user.type(input, "50{Enter}");

    const minHandle = screen.getByRole("slider", { name: /minimum value/i });
    expect(minHandle).toHaveAttribute("aria-valuenow", "50");
  });

  it("ArrowUp/ArrowDown adjust the input by 1 and never goes negative", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={0} axisMax={10} />);

    const minLabelButton = screen.getByRole("button", { name: /minimum value/i });
    await user.click(minLabelButton);

    const input = screen.getByRole("textbox", { name: /minimum value/i });
    await waitFor(() => expect(input).toHaveFocus());

    // default is 0
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveValue("0");

    await user.keyboard("{ArrowUp}{ArrowUp}{ArrowUp}");
    expect(input).toHaveValue("3");
  });

  it("commits clamped values so min cannot exceed max", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={1} axisMax={10} />);

    // Lower max to 5 using handle keyboard
    const maxHandle = screen.getByRole("slider", { name: /maximum value/i });
    maxHandle.focus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(maxHandle).toHaveAttribute("aria-valuenow", "5");

    // Try to set min to 9 via label input; should clamp to 5
    const minLabelButton = screen.getByRole("button", { name: /minimum value/i });
    await user.click(minLabelButton);

    const input = screen.getByRole("textbox", { name: /minimum value/i });
    await user.clear(input);
    await user.type(input, "9{Enter}");

    const minHandle = screen.getByRole("slider", { name: /minimum value/i });
    expect(minHandle).toHaveAttribute("aria-valuenow", "5");
  });

  it("opens an input when clicking the max label and supports ArrowUp/Down", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={0} axisMax={10} />);

    const maxLabelButton = screen.getByRole("button", { name: /maximum value/i });
    await user.click(maxLabelButton);

    const input = screen.getByRole("textbox", { name: /maximum value/i });
    await waitFor(() => expect(input).toHaveFocus());

    // default is 10
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(input).toHaveValue("8");

    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("9");

    await user.keyboard("{Enter}");

    const maxHandle = screen.getByRole("slider", { name: /maximum value/i });
    expect(maxHandle).toHaveAttribute("aria-valuenow", "9");
  });

  it("commits clamped values so max cannot go below min", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={0} axisMax={10} />);

    // Raise min to 7 using handle keyboard
    const minHandle = screen.getByRole("slider", { name: /minimum value/i });
    minHandle.focus();
    await user.keyboard(
      "{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}",
    );
    expect(minHandle).toHaveAttribute("aria-valuenow", "7");

    // Try to set max to 3 via label input; should clamp to 7
    const maxLabelButton = screen.getByRole("button", { name: /maximum value/i });
    await user.click(maxLabelButton);

    const input = screen.getByRole("textbox", { name: /maximum value/i });
    await user.clear(input);
    await user.type(input, "3{Enter}");

    const maxHandle = screen.getByRole("slider", { name: /maximum value/i });
    expect(maxHandle).toHaveAttribute("aria-valuenow", "7");
  });

  it("Escape cancels editing and restores the previous value", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={0} axisMax={10} />);

    const minLabelButton = screen.getByRole("button", { name: /minimum value/i });
    await user.click(minLabelButton);

    const input = screen.getByRole("textbox", { name: /minimum value/i });
    await waitFor(() => expect(input).toHaveFocus());

    await user.clear(input);
    await user.type(input, "9");
    await user.keyboard("{Escape}");

    // Should exit edit mode back to button
    expect(screen.getByRole("button", { name: /minimum value/i })).toBeInTheDocument();

    const minHandle = screen.getByRole("slider", { name: /minimum value/i });
    expect(minHandle).toHaveAttribute("aria-valuenow", "0");
  });

  it("invalid input is discarded on blur (no commit)", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={0} axisMax={10} />);

    const minLabelButton = screen.getByRole("button", { name: /minimum value/i });
    await user.click(minLabelButton);

    const input = screen.getByRole("textbox", { name: /minimum value/i });
    await waitFor(() => expect(input).toHaveFocus());

    await user.clear(input);
    await user.type(input, "abc");
    // Blur via keyboard navigation so updates are wrapped in act()
    await user.tab();

    // Back to button, value unchanged
    expect(
      await screen.findByRole("button", { name: /minimum value/i }),
    ).toBeInTheDocument();
    const minHandle = screen.getByRole("slider", { name: /minimum value/i });
    expect(minHandle).toHaveAttribute("aria-valuenow", "0");
  });

  it("empty input is treated as invalid and discarded on blur", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={0} axisMax={10} />);

    const minLabelButton = screen.getByRole("button", { name: /minimum value/i });
    await user.click(minLabelButton);

    const input = screen.getByRole("textbox", { name: /minimum value/i });
    await waitFor(() => expect(input).toHaveFocus());

    await user.clear(input);
    await user.tab(); // blur

    expect(
      await screen.findByRole("button", { name: /minimum value/i }),
    ).toBeInTheDocument();
    const minHandle = screen.getByRole("slider", { name: /minimum value/i });
    expect(minHandle).toHaveAttribute("aria-valuenow", "0");
  });
});

