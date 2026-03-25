import { fireEvent, render, screen } from "@testing-library/react";
import BackButton from "@/components/shared/BackButton";

declare global {
  // eslint-disable-next-line no-var
  var __routerPushMock: jest.Mock;
}

describe("<BackButton />", () => {
  beforeEach(() => {
    global.__routerPushMock.mockClear();
  });

  it("navigates home on click", () => {
    render(<BackButton />);
    fireEvent.click(screen.getByRole("button", { name: /back to home page/i }));
    expect(global.__routerPushMock).toHaveBeenCalledWith("/");
  });

  it("navigates home on Enter", () => {
    render(<BackButton />);
    const btn = screen.getByRole("button", { name: /back to home page/i });
    btn.focus();
    fireEvent.keyDown(btn, { key: "Enter" });
    expect(global.__routerPushMock).toHaveBeenCalledWith("/");
  });

  it("navigates home on Space", () => {
    render(<BackButton />);
    const btn = screen.getByRole("button", { name: /back to home page/i });
    btn.focus();
    fireEvent.keyDown(btn, { key: " " });
    expect(global.__routerPushMock).toHaveBeenCalledWith("/");
  });
});

