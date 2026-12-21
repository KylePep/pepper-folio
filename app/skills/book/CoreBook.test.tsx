import { test, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CoreBook from "./CoreBook";
import { CollectiblesProvider } from "@/components/collectibles/CollectiblesContext";
import { SKILL_DRAG_KEY } from "../Circle";
import {
  SKILLS,
  getProjectsUsingSkill,
  getOpenLayers,
  getSkillPalette,
  getValidOptions,
  type CircleSlots,
  type CoreLayer,
  type SkillId,
} from "@/lib/projects";

afterEach(cleanup);

const ALL: CoreLayer[] = ["language", "frontend", "backend", "database"];

function setup(over: Partial<React.ComponentProps<typeof CoreBook>> = {}) {
  const props = {
    slots: {} as CircleSlots,
    openLayers: ALL,
    focusedLayer: "language" as CoreLayer | null,
    onPlace: vi.fn(),
    onClear: vi.fn(),
    onFocusLayer: vi.fn(),
    ...over,
  };
  const view = render(<CoreBook {...props} />, { wrapper: CollectiblesProvider });
  return { props, view };
}

/** Find real slots that leave at least one language invalid. */
function blockedLanguageCase(): { slots: CircleSlots; blocked: SkillId } {
  const languages = getSkillPalette().find((g) => g.layer === "language")!.skills;
  const backends = getSkillPalette().find((g) => g.layer === "backend")!.skills;
  for (const b of backends) {
    const slots: CircleSlots = { backend: b };
    const valid = getValidOptions(slots, "language");
    const blocked = languages.find((l) => !valid.has(l));
    if (blocked) return { slots, blocked };
  }
  throw new Error("no blocked language found in data");
}

test("clicking a row selects it and does not place it", async () => {
  const { props } = setup();
  await userEvent.click(screen.getByRole("button", { name: "TypeScript" }));
  expect(props.onPlace).not.toHaveBeenCalled();
  expect(screen.getByRole("heading", { name: "TypeScript" })).toBeTruthy();
  expect(screen.getByText(SKILLS.typescript.description)).toBeTruthy();
  expect(screen.getByRole("button", { name: "TypeScript" }).getAttribute("aria-pressed")).toBe("true");
});

test("Place in circle places the selected skill", async () => {
  const { props } = setup();
  await userEvent.click(screen.getByRole("button", { name: "TypeScript" }));
  await userEvent.click(screen.getByRole("button", { name: "Place in circle" }));
  expect(props.onPlace).toHaveBeenCalledWith("language", "typescript");
});

test("a chosen skill offers Remove, and flips back when cleared", async () => {
  const { props, view } = setup({ slots: { language: "typescript" } });
  await userEvent.click(screen.getByRole("button", { name: "Remove from circle" }));
  expect(props.onClear).toHaveBeenCalledWith("language");
  view.rerender(<CoreBook {...props} slots={{}} />);
  expect(screen.getByRole("button", { name: "Place in circle" })).toBeTruthy();
});

test("a blocked skill cannot be placed", async () => {
  const { slots, blocked } = blockedLanguageCase();
  const { props } = setup({ slots });
  await userEvent.click(screen.getByRole("button", { name: new RegExp(`^${SKILLS[blocked].label}, not available`) }));
  const place = screen.getByRole("button", { name: "Place in circle" }) as HTMLButtonElement;
  expect(place.disabled).toBe(true);
  const note = screen.getByText("Not available with the current circle");
  expect(place.getAttribute("aria-describedby")).toBe(note.id);
  await userEvent.click(place);
  expect(props.onPlace).not.toHaveBeenCalled();
});

test("Used in caps at 4 names", async () => {
  setup();
  await userEvent.click(screen.getByRole("button", { name: SKILLS.javascript.label }));
  const used = getProjectsUsingSkill("javascript");
  const line = screen.getByText(/^Used in/);
  for (const p of used.slice(0, 4)) expect(line.textContent).toContain(p.title);
  expect(line.textContent).toContain(`+${used.length - 4} more`);
});

test("changing tab resets the selection to the new tab's default", async () => {
  const { props, view } = setup();
  await userEvent.click(screen.getByRole("button", { name: SKILLS.javascript.label }));
  expect(screen.getByRole("heading", { name: SKILLS.javascript.label })).toBeTruthy();
  view.rerender(<CoreBook {...props} focusedLayer="frontend" />);
  const frontend = getSkillPalette().find((g) => g.layer === "frontend")!.skills;
  expect(screen.getByRole("heading", { name: SKILLS[frontend[0]].label })).toBeTruthy();
  view.rerender(<CoreBook {...props} focusedLayer="language" />);
  const language = getSkillPalette().find((g) => g.layer === "language")!.skills;
  expect(language[0]).not.toBe("javascript");
  expect(screen.getByRole("heading", { name: SKILLS[language[0]].label })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: SKILLS.javascript.label })).toBeNull();
});

test("tab click focuses its layer", async () => {
  const { props } = setup();
  await userEvent.click(screen.getByRole("tab", { name: "Backend" }));
  expect(props.onFocusLayer).toHaveBeenCalledWith("backend");
});

test("usable rows are draggable with the skill id", () => {
  setup();
  const setData = vi.fn();
  fireEvent.dragStart(screen.getByRole("button", { name: "TypeScript" }), { dataTransfer: { setData } });
  expect(setData).toHaveBeenCalledWith(SKILL_DRAG_KEY, "typescript");
});

test("Place then Remove keeps keyboard focus when the page does not turn", async () => {
  // Fill the other layers greedily, then pick a language that leaves nothing open.
  let rest: CircleSlots = {};
  for (const l of ["frontend", "backend", "database"] as CoreLayer[]) {
    const first = [...getValidOptions(rest, l)][0];
    if (first) rest = { ...rest, [l]: first };
  }
  const id = [...getValidOptions(rest, "language")].find((l) => getOpenLayers({ ...rest, language: l }).length === 0);
  if (!id) throw new Error("no fully-filling language in data; adjust fixture");
  const onPlace = vi.fn();
  const onFocusLayer = vi.fn();
  const { props, view } = setup({ slots: rest, openLayers: ["language"], onPlace, onFocusLayer });
  await userEvent.click(screen.getByRole("button", { name: new RegExp("^" + SKILLS[id].label + "$") }));
  const place = screen.getByRole("button", { name: "Place in circle" });
  place.focus();
  await userEvent.keyboard("{Enter}");
  expect(onPlace).toHaveBeenCalledWith("language", id);
  expect(onFocusLayer).not.toHaveBeenCalled();
  view.rerender(<CoreBook {...props} slots={{ ...rest, language: id }} />);
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove from circle" }));
});

test("Place turns to the next open layer and focuses its tab", async () => {
  const onPlace = vi.fn();
  const onFocusLayer = vi.fn();
  const { props, view } = setup({ onPlace, onFocusLayer });
  await userEvent.click(screen.getByRole("button", { name: "TypeScript" }));
  await userEvent.click(screen.getByRole("button", { name: "Place in circle" }));
  expect(onPlace).toHaveBeenCalledWith("language", "typescript");
  const slots: CircleSlots = { language: "typescript" };
  const next = getOpenLayers(slots)[0];
  expect(onFocusLayer).toHaveBeenCalledWith(next);
  view.rerender(<CoreBook {...props} slots={slots} focusedLayer={next} />);
  const tab = screen.getByRole("tab", { selected: true });
  expect(document.activeElement).toBe(tab);
});

test("Remove and row clicks do not turn the page", async () => {
  const onFocusLayer = vi.fn();
  setup({ slots: { language: "typescript" }, onFocusLayer });
  await userEvent.click(screen.getByRole("button", { name: "Remove from circle" }));
  expect(onFocusLayer).not.toHaveBeenCalled();
});

test("row state is exposed in the accessible name", () => {
  const { slots, blocked } = blockedLanguageCase();
  setup({ slots: { ...slots, language: "typescript" } });
  expect(screen.getByRole("button", { name: /^TypeScript, in circle/ })).toBeTruthy();
  // Everything else on the language layer is blocked once one is chosen.
  expect(screen.getAllByRole("button", { name: /, not available$/ }).length).toBeGreaterThan(0);
  void blocked;
});

test("tabs announce filled and locked state", () => {
  setup({ slots: { language: "typescript" }, openLayers: ["language", "frontend"] });
  expect(screen.getByRole("tab", { name: /^Languages, filled/ })).toBeTruthy();
  expect(screen.getByRole("tab", { name: /^Backend, locked/ })).toBeTruthy();
});

test("when the layer's chosen skill changes, the selection follows it", async () => {
  const { props, view } = setup();
  await userEvent.click(screen.getByRole("button", { name: "TypeScript" }));
  view.rerender(<CoreBook {...props} slots={{ language: "javascript" }} />);
  expect(screen.getByRole("heading", { name: SKILLS.javascript.label })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Remove from circle" })).toBeTruthy();
  expect(screen.queryByText("Not available with the current circle")).toBeNull();
});

test("the leather collectible shows on Frontend and not on Languages", () => {
  const { props, view } = setup();
  expect(screen.queryByRole("button", { name: /Leather/ })).toBeNull();
  view.rerender(<CoreBook {...props} focusedLayer="frontend" />);
  expect(screen.queryByRole("button", { name: /Leather/ })).not.toBeNull();
});
