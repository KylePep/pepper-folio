import { test, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { projects } from "@/lib/projects";
import CrystalRow from "./CrystalRow";

// jsdom has no PointerEvent, and MouseEvent keeps clientX/clientY.
if (!("PointerEvent" in window)) {
  class PointerEventPolyfill extends MouseEvent {}
  (window as unknown as { PointerEvent: unknown }).PointerEvent = PointerEventPolyfill;
}

afterEach(cleanup);

const [a, b, c] = projects;

function swipe(el: Element, { dx, dy }: { dx: number; dy: number }) {
  const opts = (x: number, y: number) => ({ clientX: x, clientY: y, bubbles: true });
  fireEvent.pointerDown(el, opts(200, 100));
  fireEvent.pointerMove(el, opts(200 + dx, 100 + dy));
  fireEvent.pointerUp(el, opts(200 + dx, 100 + dy));
}

function setup(activeIndex = 1) {
  const sel = vi.fn();
  const step = vi.fn();
  const utils = render(
    <CrystalRow projects={[a, b, c]} activeIndex={activeIndex} onSelect={sel} onStep={step} />,
  );
  return { sel, step, ...utils };
}

test("renders a crystal and a pip per project, no pips for one project", () => {
  const { rerender, sel, step } = setup();
  expect(screen.getAllByRole("group")).toHaveLength(3);
  expect(screen.getAllByTestId("pip")).toHaveLength(3);
  rerender(<CrystalRow projects={[a]} activeIndex={0} onSelect={sel} onStep={step} />);
  expect(screen.queryAllByTestId("pip")).toHaveLength(0);
});

test("tapping a side crystal selects it", async () => {
  const { sel } = setup();
  await userEvent.setup().click(screen.getByRole("button", { name: `Show ${c.title}` }));
  expect(sel).toHaveBeenCalledWith(2);
});

test("arrow keys only work from inside the row", () => {
  const { step } = setup();
  fireEvent.keyDown(document.body, { key: "ArrowRight" });
  expect(step).not.toHaveBeenCalled();
  const row = screen.getByTestId("crystal-row");
  fireEvent.keyDown(row, { key: "ArrowRight" });
  expect(step).toHaveBeenLastCalledWith(1);
  fireEvent.keyDown(row, { key: "ArrowLeft" });
  expect(step).toHaveBeenLastCalledWith(-1);
});

test("swipes step, short wobbles stay taps, vertical drags do nothing", () => {
  const { step } = setup();
  const active = screen.getByRole("group", { name: new RegExp(`^${b.title}, `) });

  swipe(active, { dx: -80, dy: 5 });
  expect(step).toHaveBeenCalledTimes(1);
  expect(step).toHaveBeenLastCalledWith(1);

  swipe(active, { dx: 80, dy: 5 });
  expect(step).toHaveBeenLastCalledWith(-1);
  expect(step).toHaveBeenCalledTimes(2);

  swipe(active, { dx: 20, dy: 2 });
  fireEvent.click(screen.getByRole("button", { name: `${b.title}: show description` }));
  expect(screen.getByRole("button", { name: `Show ${b.title} name` })).toBeTruthy();
  expect(step).toHaveBeenCalledTimes(2);

  swipe(active, { dx: 50, dy: 90 });
  expect(step).toHaveBeenCalledTimes(2);
});

test("the click after a swipe is suppressed", () => {
  const { sel, step } = setup();
  const side = screen.getByRole("button", { name: `Show ${c.title}` });
  swipe(side, { dx: -80, dy: 0 });
  fireEvent.click(side);
  expect(step).toHaveBeenCalledWith(1);
  expect(sel).not.toHaveBeenCalled();
});

test("flip resets when the active project changes", async () => {
  const user = userEvent.setup();
  const { rerender, sel, step } = setup();
  await user.click(screen.getByRole("button", { name: `${b.title}: show description` }));
  expect(screen.getByRole("button", { name: `Show ${b.title} name` })).toBeTruthy();
  rerender(<CrystalRow projects={[a, b, c]} activeIndex={2} onSelect={sel} onStep={step} />);
  act(() => {});
  rerender(<CrystalRow projects={[a, b, c]} activeIndex={1} onSelect={sel} onStep={step} />);
  expect(screen.getByRole("button", { name: `${b.title}: show description` })).toBeTruthy();
});
