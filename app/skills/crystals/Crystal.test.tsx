import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { projects } from "@/lib/projects";
import Crystal from "./Crystal";

const partyup = projects.find((p) => p.id === "partyup")!;

test("crystal exposes separate flip, map and activate targets", async () => {
  const user = userEvent.setup();
  const flip = vi.fn();
  const act = vi.fn();
  const props = { project: partyup, position: 1, count: 3, onFlip: flip, onActivate: act };

  const { rerender } = render(<Crystal {...props} active flipped={false} />);
  await user.click(screen.getByRole("button", { name: "PartyUp: show description" }));
  expect(flip).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("link", { name: "View PartyUp on the map" })).toBeNull();
  expect(screen.getByRole("group", { name: "PartyUp, 2 of 3" })).toBeTruthy();

  rerender(<Crystal {...props} active flipped />);
  expect(
    screen.getByRole("link", { name: "View PartyUp on the map" }).getAttribute("href"),
  ).toBe("/projects?project=partyup");
  const flipBack = screen.getByRole("button", { name: "Show PartyUp name" });
  const descId = flipBack.getAttribute("aria-describedby")!;
  expect(document.getElementById(descId)!.textContent).toBe(partyup.description);
  const pin = screen.getByRole("link", { name: /on the map/ });
  const pct = (v: string) => parseFloat(v);
  expect(pct(pin.style.top) + pct(pin.style.height)).toBeLessThanOrEqual(
    pct(flipBack.style.top),
  );
  await user.click(flipBack);
  expect(flip).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("link", { name: /on the map/ }).closest("button")).toBeNull();

  rerender(<Crystal {...props} active={false} flipped={false} />);
  await user.click(screen.getByRole("button", { name: "Show PartyUp" }));
  expect(act).toHaveBeenCalledTimes(1);
  expect(flip).toHaveBeenCalledTimes(2);
});
