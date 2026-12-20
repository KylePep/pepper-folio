import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { FLAIR_LAYER_COLORS, SKILLS, getProjectFlairEntries, projects } from "@/lib/projects";
import FlairOrbit from "./FlairOrbit";

afterEach(cleanup);

const partyup = projects.find((p) => p.id === "partyup")!;

test("renders one shard tag per flair entry, coloured by layer", () => {
  render(<FlairOrbit project={partyup} />);
  const tags = screen.getAllByTestId("flair-tag");
  expect(tags.map((t) => t.textContent)).toEqual(
    getProjectFlairEntries(partyup).map((e) => SKILLS[e.id].label),
  );
  expect(screen.getByText("JWT").closest("[data-testid=flair-tag]")!.getAttribute("style")).toContain(
    FLAIR_LAYER_COLORS.auth,
  );
});
