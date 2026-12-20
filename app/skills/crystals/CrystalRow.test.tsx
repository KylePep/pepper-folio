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

function Row({ index }: { index: number }) {
  return <CrystalRow projects={[a, b, c]} activeIndex={index} onSelect={() => {}} onStep={() => {}} />;
}

const rowEl = () => screen.getByTestId("crystal-row");

test("focus stays in the row when the active crystal changes by keyboard", () => {
  const { rerender } = render(<Row index={0} />);
  const btn = screen.getByRole("button", { name: `${a.title}: show description` });
  btn.focus();
  fireEvent.keyDown(btn, { key: "ArrowRight" });
  rerender(<Row index={1} />);
  const next = screen.getByRole("button", { name: `${b.title}: show description` });
  expect(rowEl().contains(document.activeElement)).toBe(true);
  expect(document.activeElement).toBe(next);
});

test("focus follows when a side crystal is clicked", () => {
  const { rerender } = render(<Row index={1} />);
  const side = screen.getByRole("button", { name: `Show ${c.title}` });
  side.focus();
  fireEvent.click(side);
  rerender(<Row index={2} />);
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: `${c.title}: show description` }),
  );
});

test("changing the active crystal while focus is outside the row does not steal focus", () => {
  const { rerender } = render(
    <>
      <button>outside</button>
      <Row index={0} />
    </>,
  );
  const outside = screen.getByRole("button", { name: "outside" });
  outside.focus();
  rerender(
    <>
      <button>outside</button>
      <Row index={1} />
    </>,
  );
  expect(document.activeElement).toBe(outside);
});

test("a keyboard flip moves focus to the other face's button and back", async () => {
  const user = userEvent.setup();
  render(<Row index={0} />);
  screen.getByRole("button", { name: `${a.title}: show description` }).focus();
  await user.keyboard("{Enter}");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: `Show ${a.title} name` }));
  await user.keyboard("{Enter}");
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: `${a.title}: show description` }),
  );
});

test("a swipe flag does not outlive its click", async () => {
  vi.useFakeTimers();
  try {
    const { sel } = setup();
    const side = screen.getByRole("button", { name: `Show ${c.title}` });
    swipe(side, { dx: -80, dy: 0 });
    vi.runAllTimers();
    fireEvent.click(side);
    expect(sel).toHaveBeenCalledWith(2);
  } finally {
    vi.useRealTimers();
  }
});
