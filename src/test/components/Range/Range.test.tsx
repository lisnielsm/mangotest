import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { act } from "react";
import userEvent from "@testing-library/user-event";
import Range from "@/components/Range/Range";

describe("<Range />", () => {
  it("renders two slider handles with correct aria in normal mode", () => {
    render(<Range mode="normal" axisMin={1} axisMax={100} />);

    const sliders = screen.getAllByRole("slider");
    expect(sliders).toHaveLength(2);

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });

    expect(min).toHaveAttribute("aria-valuemin", "1");
    expect(min).toHaveAttribute("aria-valuemax", "100");
    expect(min).toHaveAttribute("aria-valuenow", "1");

    expect(max).toHaveAttribute("aria-valuemin", "1");
    expect(max).toHaveAttribute("aria-valuemax", "100");
    expect(max).toHaveAttribute("aria-valuenow", "100");
  });

  it("supports keyboard adjustment on handles and prevents crossing (normal)", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={1} axisMax={10} />);

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });

    min.focus();
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(min).toHaveAttribute("aria-valuenow", "4");

    max.focus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(max).toHaveAttribute("aria-valuenow", "8");

    // Try to push min above max: should clamp to max value
    min.focus();
    await user.keyboard("{End}");
    expect(min).toHaveAttribute("aria-valuenow", "8");

    // Try to push max below min: should clamp to min value
    max.focus();
    await user.keyboard("{Home}");
    expect(max).toHaveAttribute("aria-valuenow", "8");
  });

  it("covers remaining normal keyboard branches (ArrowLeft/Home on min, ArrowRight/End on max)", async () => {
    const user = userEvent.setup();
    render(<Range mode="normal" axisMin={1} axisMax={10} />);

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });

    // Move min right then ArrowLeft back (covers ArrowLeft branch)
    min.focus();
    await user.keyboard("{ArrowRight}{ArrowLeft}");
    expect(min).toHaveAttribute("aria-valuenow", "1");

    // Home on min clamps to axisMin (covers Home branch)
    await user.keyboard("{Home}");
    expect(min).toHaveAttribute("aria-valuenow", "1");

    // ArrowRight on max increases (covers ArrowRight branch)
    max.focus();
    await user.keyboard("{ArrowLeft}{ArrowRight}");
    expect(max).toHaveAttribute("aria-valuenow", "10");

    // End on max clamps to axisMax (covers End branch)
    await user.keyboard("{End}");
    expect(max).toHaveAttribute("aria-valuenow", "10");
  });

  it("supports discrete selection by keyboard and prevents crossing (fixed)", async () => {
    const user = userEvent.setup();
    render(<Range mode="fixed" options={[1.99, 5.99, 10.99, 30.99]} />);

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });

    expect(min).toHaveAttribute("aria-valuenow", "1.99");
    expect(max).toHaveAttribute("aria-valuenow", "30.99");

    min.focus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(min).toHaveAttribute("aria-valuenow", "10.99");

    // Move max left once
    max.focus();
    await user.keyboard("{ArrowLeft}");
    expect(max).toHaveAttribute("aria-valuenow", "10.99");

    // Ensure min cannot move beyond max (already equal)
    min.focus();
    await user.keyboard("{ArrowRight}");
    expect(min).toHaveAttribute("aria-valuenow", "10.99");
  });

  it("supports Home/End on fixed mode handles", async () => {
    const user = userEvent.setup();
    render(<Range mode="fixed" options={[1, 2, 3, 4]} />);

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });

    // Move min right twice then Home back to 0
    min.focus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(min).toHaveAttribute("aria-valuenow", "3");
    await user.keyboard("{Home}");
    expect(min).toHaveAttribute("aria-valuenow", "1");

    // Move max left twice then End to last
    max.focus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(max).toHaveAttribute("aria-valuenow", "2");
    await user.keyboard("{End}");
    expect(max).toHaveAttribute("aria-valuenow", "4");
  });

  it("covers remaining fixed keyboard branches (min ArrowLeft/End, max ArrowRight/Home)", async () => {
    const user = userEvent.setup();
    render(<Range mode="fixed" options={[1, 2, 3, 4]} />);

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });

    // Move min right then ArrowLeft back (covers fixed min ArrowLeft)
    min.focus();
    await user.keyboard("{ArrowRight}{ArrowLeft}");
    expect(min).toHaveAttribute("aria-valuenow", "1");

    // Move min to max via End (covers fixed min End)
    await user.keyboard("{End}");
    // End for min clamps to current upper index (which is last by default)
    expect(min).toHaveAttribute("aria-valuenow", "4");

    // Move max left then ArrowRight back (covers fixed max ArrowRight)
    max.focus();
    await user.keyboard("{ArrowLeft}{ArrowRight}");
    expect(max).toHaveAttribute("aria-valuenow", "4");

    // Home for max clamps to current lower index (covers fixed max Home)
    await user.keyboard("{Home}");
    expect(max).toHaveAttribute("aria-valuenow", "4");
  });

  it("supports pointer dragging on the min handle (normal)", async () => {
    const { container } = render(<Range mode="normal" axisMin={0} axisMax={100} />);

    const track = container.querySelector(".track") as HTMLDivElement | null;
    expect(track).not.toBeNull();
    track!.getBoundingClientRect = () =>
      ({
        left: 0,
        width: 100,
        top: 0,
        right: 100,
        bottom: 10,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    const min = screen.getByRole("slider", { name: /minimum value/i });

    fireEvent.pointerDown(min, { clientX: 0, pointerId: 1 });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", { clientX: 50, pointerId: 1 }),
      );
      window.dispatchEvent(
        new PointerEvent("pointerup", { clientX: 50, pointerId: 1 }),
      );
    });

    await waitFor(() => {
      expect(min).toHaveAttribute("aria-valuenow", "50");
    });
  });

  it("snaps to discrete options on pointer dragging (fixed)", async () => {
    const options = [1.99, 5.99, 10.99, 30.99];
    const { container } = render(<Range mode="fixed" options={options} />);

    const track = container.querySelector(".track") as HTMLDivElement | null;
    expect(track).not.toBeNull();
    track!.getBoundingClientRect = () =>
      ({
        left: 0,
        width: 100,
        top: 0,
        right: 100,
        bottom: 10,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    const min = screen.getByRole("slider", { name: /minimum value/i });

    // Drag near 66% → index 2 (10.99)
    fireEvent.pointerDown(min, { clientX: 0, pointerId: 2 });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", { clientX: 66, pointerId: 2 }),
      );
      window.dispatchEvent(
        new PointerEvent("pointerup", { clientX: 66, pointerId: 2 }),
      );
    });

    await waitFor(() => {
      expect(min).toHaveAttribute("aria-valuenow", "10.99");
    });
  });

  it("supports pointer dragging on the max handle (normal)", async () => {
    const { container } = render(<Range mode="normal" axisMin={0} axisMax={100} />);

    const track = container.querySelector(".track") as HTMLDivElement | null;
    expect(track).not.toBeNull();
    track!.getBoundingClientRect = () =>
      ({
        left: 0,
        width: 100,
        top: 0,
        right: 100,
        bottom: 10,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    const max = screen.getByRole("slider", { name: /maximum value/i });

    fireEvent.pointerDown(max, { clientX: 100, pointerId: 3 });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", { clientX: 25, pointerId: 3 }),
      );
      window.dispatchEvent(
        new PointerEvent("pointerup", { clientX: 25, pointerId: 3 }),
      );
    });

    await waitFor(() => {
      expect(max).toHaveAttribute("aria-valuenow", "25");
    });
  });

  it("prevents crossing while dragging (normal)", async () => {
    const { container } = render(<Range mode="normal" axisMin={0} axisMax={100} />);

    const track = container.querySelector(".track") as HTMLDivElement | null;
    expect(track).not.toBeNull();
    track!.getBoundingClientRect = () =>
      ({
        left: 0,
        width: 100,
        top: 0,
        right: 100,
        bottom: 10,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });

    // First drag max down to 30
    fireEvent.pointerDown(max, { clientX: 100, pointerId: 4 });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", { clientX: 30, pointerId: 4 }),
      );
      window.dispatchEvent(
        new PointerEvent("pointerup", { clientX: 30, pointerId: 4 }),
      );
    });

    await waitFor(() => {
      expect(max).toHaveAttribute("aria-valuenow", "30");
    });

    // Now try to drag min beyond 30 (to 80) — should clamp at 30
    fireEvent.pointerDown(min, { clientX: 0, pointerId: 5 });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", { clientX: 80, pointerId: 5 }),
      );
      window.dispatchEvent(
        new PointerEvent("pointerup", { clientX: 80, pointerId: 5 }),
      );
    });

    await waitFor(() => {
      expect(min).toHaveAttribute("aria-valuenow", "30");
    });
  });

  it("handles fixed mode with a single option", () => {
    render(<Range mode="fixed" options={[7.5]} />);

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });
    expect(min).toHaveAttribute("aria-valuenow", "7.5");
    expect(max).toHaveAttribute("aria-valuenow", "7.5");
  });

  it("supports pointer dragging on the max handle (fixed)", async () => {
    const options = [1.99, 5.99, 10.99, 30.99];
    const { container } = render(<Range mode="fixed" options={options} />);

    const track = container.querySelector(".track") as HTMLDivElement | null;
    expect(track).not.toBeNull();
    track!.getBoundingClientRect = () =>
      ({
        left: 0,
        width: 100,
        top: 0,
        right: 100,
        bottom: 10,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    const max = screen.getByRole("slider", { name: /maximum value/i });

    // Drag near 33% → index 1 (5.99)
    fireEvent.pointerDown(max, { clientX: 100, pointerId: 6 });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", { clientX: 33, pointerId: 6 }),
      );
      window.dispatchEvent(
        new PointerEvent("pointerup", { clientX: 33, pointerId: 6 }),
      );
    });

    await waitFor(() => {
      expect(max).toHaveAttribute("aria-valuenow", "5.99");
    });
  });

  it("prevents crossing while dragging (fixed)", async () => {
    const options = [1.99, 5.99, 10.99, 30.99];
    const { container } = render(<Range mode="fixed" options={options} />);

    const track = container.querySelector(".track") as HTMLDivElement | null;
    expect(track).not.toBeNull();
    track!.getBoundingClientRect = () =>
      ({
        left: 0,
        width: 100,
        top: 0,
        right: 100,
        bottom: 10,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;

    const min = screen.getByRole("slider", { name: /minimum value/i });
    const max = screen.getByRole("slider", { name: /maximum value/i });

    // Drag min to index 2 (10.99)
    fireEvent.pointerDown(min, { clientX: 0, pointerId: 7 });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", { clientX: 66, pointerId: 7 }),
      );
      window.dispatchEvent(
        new PointerEvent("pointerup", { clientX: 66, pointerId: 7 }),
      );
    });
    await waitFor(() => expect(min).toHaveAttribute("aria-valuenow", "10.99"));

    // Now attempt to drag max to index 0 (1.99), should clamp to min (10.99)
    fireEvent.pointerDown(max, { clientX: 100, pointerId: 8 });
    await act(async () => {
      window.dispatchEvent(
        new PointerEvent("pointermove", { clientX: 0, pointerId: 8 }),
      );
      window.dispatchEvent(
        new PointerEvent("pointerup", { clientX: 0, pointerId: 8 }),
      );
    });

    await waitFor(() => {
      expect(max).toHaveAttribute("aria-valuenow", "10.99");
    });
  });
});

