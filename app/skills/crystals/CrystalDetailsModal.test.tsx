import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CrystalDetailsModal from "./CrystalDetailsModal";
import FlairOrbit from "../FlairOrbit";
import { CORE_LAYERS, SKILLS, getProjectFlairEntries, projects } from "@/lib/projects";

// jsdom has no <dialog> modal API
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});
afterEach(cleanup);

const partyup = projects.find((p) => p.id === "partyup")!;

test("shows only what the crystal shows: name, description, stack, flair, map link", () => {
  render(<CrystalDetailsModal project={partyup} open onClose={() => {}} />);

  const dialog = screen.getByRole("dialog", { name: "PartyUp" });
  expect(dialog.hasAttribute("open")).toBe(true);
  expect(screen.getByText(partyup.description)).toBeTruthy();

  const core = CORE_LAYERS.flatMap((l) => partyup.stack[l] ?? []);
  for (const id of core) expect(screen.getByText(SKILLS[id].label)).toBeTruthy();

  expect(screen.getAllByTestId("detail-flair")).toHaveLength(getProjectFlairEntries(partyup).length);
  expect(screen.getByRole("link", { name: /View on map/ }).getAttribute("href")).toBe("/projects?project=partyup");
  expect(screen.queryByText(partyup.longDescription)).toBeNull();
});

test("the close button calls onClose", async () => {
  const onClose = vi.fn();
  render(<CrystalDetailsModal project={partyup} open onClose={onClose} />);
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(onClose).toHaveBeenCalled();
});

test("a paused orbit holds its tags still", () => {
  const { rerender } = render(<FlairOrbit project={partyup} paused />);
  expect(screen.getByTestId("flair-orbit").classList.contains("flair-paused")).toBe(true);
  rerender(<FlairOrbit project={partyup} />);
  expect(screen.getByTestId("flair-orbit").classList.contains("flair-paused")).toBe(false);
});
