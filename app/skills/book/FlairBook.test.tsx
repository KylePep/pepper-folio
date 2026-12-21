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
    const btn = screen.getByRole("button", { name: new RegExp(`^${g.label}\\s*\\d+$`) });
    expect(btn.textContent).toContain(String(starts[g.layer]));
  }
});

test("a contents entry turns to that category", async () => {
  render(<FlairBook />);
  const target = groups.find((g) => spreadOfPage(starts[g.layer] ?? 0) > 0)!;
  await userEvent.click(screen.getByRole("button", { name: new RegExp(`^${target.label}\\s*\\d+$`) }));
  expect(screen.getByRole("heading", { name: target.label })).toBeTruthy();
});

/** Turn forward until the Docker row is on screen. */
async function showDocker() {
  const next = screen.getByRole("button", { name: "Next page" });
  for (let i = 0; i < pages.length && !screen.queryByRole("button", { name: "Docker" }); i++) {
    await userEvent.click(next);
  }
  return screen.getByRole("button", { name: "Docker" });
}

test("clicking a flair opens its card; Esc closes and returns focus", async () => {
  render(<FlairBook />);
  const row = await showDocker();
  await userEvent.click(row);
  const dialog = screen.getByRole("dialog", { name: "Docker" });
  expect(dialog.textContent).toContain(SKILLS.docker.description);
  await userEvent.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Docker" }));
});

test("clicking outside the card closes it", async () => {
  render(<FlairBook />);
  await userEvent.click(await showDocker());
  await userEvent.click(document.body);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("turning the page closes the card", async () => {
  render(<FlairBook />);
  await userEvent.click(await showDocker());
  expect(screen.getByRole("dialog")).toBeTruthy();
  const next = screen.queryByRole("button", { name: "Next page" }) as HTMLButtonElement;
  const prev = screen.getByRole("button", { name: "Previous page" });
  await userEvent.click(next.disabled ? prev : next);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("flair pulled by the active project is dimmed", () => {
  const active = projects.find((p) => getProjectFlair(p).length > 0)!;
  const first = getProjectFlair(active)[0];
  render(<FlairBook active={active} />);
  // find the page holding it by walking spreads
  const flairIds = pages.flat().filter((r) => r.kind === "skill").map((r) => (r as { id: string }).id);
  expect(flairIds).toContain(first);
  // contents spread shows page 1; walk until visible
  return (async () => {
    const next = screen.getByRole("button", { name: "Next page" });
    for (let i = 0; i < pages.length && !screen.queryByRole("button", { name: SKILLS[first].label }); i++) {
      await userEvent.click(next);
    }
    const row = screen.getByRole("button", { name: SKILLS[first].label });
    expect(row.hasAttribute("data-pulled")).toBe(true);
  })();
});
