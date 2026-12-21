import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FlairBook from "./FlairBook";
import { paginateFlair, spreadOfPage } from "./flairPages";
import { SKILLS, getFlairPalette, getProjectFlair, projects } from "@/lib/projects";

afterEach(cleanup);

const groups = getFlairPalette();
const { pages, starts } = paginateFlair(groups);

test("contents lists every category with its start page", () => {
  render(<FlairBook />);
  for (const g of groups) {
    if (starts[g.layer] === undefined) continue;
    const btn = screen.getByRole("button", { name: `${g.label}, page ${starts[g.layer]}` });
    expect(btn.textContent).toContain(String(starts[g.layer]));
  }
});

test("a contents entry turns to that category", async () => {
  render(<FlairBook />);
  const target = groups.find((g) => spreadOfPage(starts[g.layer] ?? 0) > 0)!;
  await userEvent.click(screen.getByRole("button", { name: `${target.label}, page ${starts[target.layer]}` }));
  expect(screen.getByRole("heading", { name: target.label })).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole("heading", { name: target.label }));
});

test("the flair card's description is announced", async () => {
  render(<FlairBook />);
  await userEvent.click(await showRow("Docker"));
  const dialog = screen.getByRole("dialog", { name: "Docker" });
  const desc = document.getElementById(dialog.getAttribute("aria-describedby")!);
  expect(desc?.textContent).toBeTruthy();
});

/** Turn forward until the row labelled `label` is on screen. */
async function showRow(label: string) {
  const next = screen.getByRole("button", { name: "Next page" });
  for (let i = 0; i < pages.length && !screen.queryByRole("button", { name: label }); i++) {
    await userEvent.click(next);
  }
  return screen.getByRole("button", { name: label });
}

test("clicking a flair opens its card; Esc closes and returns focus", async () => {
  render(<FlairBook />);
  await userEvent.click(await showRow("Docker"));
  const dialog = screen.getByRole("dialog", { name: "Docker" });
  expect(dialog.textContent).toContain(SKILLS.docker.description);
  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Docker" }));
});

test("the card is a non-modal dialog labelled by its name, with focus on Close", async () => {
  render(<FlairBook />);
  await userEvent.click(await showRow("Docker"));
  const dialog = screen.getByRole("dialog");
  expect(dialog.getAttribute("aria-modal")).toBe("false");
  const labelId = dialog.getAttribute("aria-labelledby")!;
  expect(document.getElementById(labelId)!.textContent).toBe("Docker");
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Close" }));
});

test("an Escape another handler already consumed does not close the card", async () => {
  render(<FlairBook />);
  await userEvent.click(await showRow("Docker"));
  const stop = (e: KeyboardEvent) => e.preventDefault();
  window.addEventListener("keydown", stop, true);
  await userEvent.keyboard("{Escape}");
  window.removeEventListener("keydown", stop, true);
  expect(screen.getByRole("dialog")).toBeTruthy();
});

test("clicking outside the card closes it", async () => {
  render(<FlairBook />);
  await userEvent.click(await showRow("Docker"));
  await userEvent.click(document.body);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("clicking another flair row opens that row's card instead", async () => {
  render(<FlairBook />);
  await userEvent.click(await showRow("Docker"));
  const idx = pages.findIndex((p) => p.some((r) => r.kind === "skill" && r.id === "docker")) + 1;
  const left = 2 * Math.floor(idx / 2);
  const other = [left, left + 1]
    .flatMap((pg) => pages[pg - 1] ?? [])
    .find((r) => r.kind === "skill" && r.id !== "docker");
  if (!other || other.kind !== "skill") throw new Error("no other row on spread");
  const label = SKILLS[other.id].label;
  await userEvent.click(screen.getByRole("button", { name: label }));
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
  expect(screen.getByRole("dialog", { name: label })).toBeTruthy();
});

test("turning the page closes the card", async () => {
  render(<FlairBook />);
  await userEvent.click(await showRow("Docker"));
  expect(screen.getByRole("dialog")).toBeTruthy();
  const next = screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement;
  const prev = screen.getByRole("button", { name: "Previous page" });
  await userEvent.click(next.disabled ? prev : next);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("returning to the spread does not bring the card back", async () => {
  render(<FlairBook />);
  await userEvent.click(await showRow("Docker"));
  const next = screen.getByRole("button", { name: "Next page" }) as HTMLButtonElement;
  const prev = screen.getByRole("button", { name: "Previous page" });
  const [first, second] = next.disabled ? [prev, next] : [next, prev];
  await userEvent.click(first);
  await userEvent.click(second);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("flair pulled by the active project is dimmed", async () => {
  const active = projects.find((p) => getProjectFlair(p).length > 0)!;
  const first = getProjectFlair(active)[0];
  render(<FlairBook active={active} />);
  const row = await showRow(SKILLS[first].label);
  expect(row.hasAttribute("data-pulled")).toBe(true);
});
