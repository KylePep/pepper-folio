// Lets the home-page DraggableCart tell the Navbar's console cart that the
// cartridge has already been pushed in, so the console doesn't replay its
// `cart-insert` drop animation right after the drag animation finished.

let pending: { href: string; at: number } | null = null;

export function handOffCart(href: string) {
  pending = { href, at: performance.now() };
}

export function takeCartHandoff(href: string): boolean {
  const hit =
    pending !== null &&
    pending.href === href &&
    performance.now() - pending.at < 5000; // ignore a stale handoff from a navigation that never finished

  // Clear on the next tick, not right away: the Navbar renders two consoles
  // (desktop + mobile) and Strict Mode runs state initializers twice, so
  // every one of those reads in the same render needs to see it.
  if (hit) setTimeout(() => { pending = null; }, 0);
  return hit;
}