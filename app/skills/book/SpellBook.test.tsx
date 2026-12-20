import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SpellBook from "./SpellBook";

afterEach(cleanup);

const tabs = [
  { key: "a", label: "Alpha" },
  { key: "b", label: "Beta" },
];

test("renders both pages and the tabs", () => {
  render(<SpellBook title="Core" tabs={tabs} activeTab={0} turnIndex={0} left="L" right="R" />);
  expect(screen.getByRole("tablist", { name: "Core" })).toBeTruthy();
  expect(screen.getAllByRole("tab")).toHaveLength(2);
  expect(screen.getByRole("tab", { name: "Alpha" }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByText("L")).toBeTruthy();
  expect(screen.getByText("R")).toBeTruthy();
});

test("tab click reports its index", async () => {
  const onTabChange = vi.fn();
  render(<SpellBook title="Core" tabs={tabs} activeTab={0} onTabChange={onTabChange} turnIndex={0} left="L" right="R" />);
  await userEvent.click(screen.getByRole("tab", { name: "Beta" }));
  expect(onTabChange).toHaveBeenCalledWith(1);
});

test("footer turns and disables at the ends", async () => {
  const onTurn = vi.fn();
  render(
    <SpellBook
      title="Flair"
      turnIndex={0}
      left="L"
      right="R"
      footer={{ label: "1 / 3", canBack: false, canForward: true, onTurn }}
    />,
  );
  expect((screen.getByRole("button", { name: "Previous page" }) as HTMLButtonElement).disabled).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(onTurn).toHaveBeenCalledWith(1);
  expect(screen.getByText("1 / 3")).toBeTruthy();
});

test("turn direction follows turnIndex", () => {
  const { rerender, container } = render(<SpellBook title="t" turnIndex={0} left="a" right="b" />);
  rerender(<SpellBook title="t" turnIndex={1} left="c" right="d" />);
  expect(container.querySelector(".book-turn-fwd")).toBeTruthy();
  rerender(<SpellBook title="t" turnIndex={0} left="a" right="b" />);
  expect(container.querySelector(".book-turn-back")).toBeTruthy();
});

test("renders children as an overlay", () => {
  render(
    <SpellBook title="t" turnIndex={0} left="a" right="b">
      <div>card</div>
    </SpellBook>,
  );
  expect(screen.getByText("card")).toBeTruthy();
});

test("no turn animation on first mount", () => {
  const { container } = render(<SpellBook title="t" turnIndex={3} left="a" right="b" />);
  expect(container.querySelector(".book-turn-fwd")).toBeNull();
  expect(container.querySelector(".book-turn-back")).toBeNull();
});

test("tabs control a labelled tabpanel", () => {
  render(<SpellBook title="Core" tabs={tabs} activeTab={1} turnIndex={0} left="L" right="R" />);
  const panel = screen.getByRole("tabpanel");
  const active = screen.getByRole("tab", { name: "Beta" });
  expect(panel.getAttribute("aria-labelledby")).toBe(active.id);
  expect(active.getAttribute("aria-controls")).toBe(panel.id);
});

test("without tabs the shell is a labelled region", () => {
  render(<SpellBook title="Flair" turnIndex={0} left="L" right="R" />);
  expect(screen.getByRole("region", { name: "Flair" })).toBeTruthy();
});
