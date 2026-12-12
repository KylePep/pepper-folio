// Keyframes and a few effects Tailwind can't express on its own.
// Rendered in a <style> tag by ProjectView so there's no global CSS to wire up.
export const questViewCss = `
@keyframes qv-panel-in-x { from { opacity: 0; transform: translateX(-32px); } to { opacity: 1; transform: none; } }
@keyframes qv-panel-in-y { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: none; } }
@keyframes qv-rise { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes qv-shine { from { background-position: 200% 0; } to { background-position: -200% 0; } }
@keyframes qv-pop { 0% { opacity: 0; transform: scale(.85); } 70% { transform: scale(1.04); } 100% { opacity: 1; transform: none; } }

.qv-panel { animation: qv-panel-in-y 360ms cubic-bezier(.2,.8,.2,1) both; }
@media (min-width: 768px) { .qv-panel { animation-name: qv-panel-in-x; } }

.qv-rise { animation: qv-rise 420ms cubic-bezier(.2,.8,.2,1) both; }
.qv-pop  { animation: qv-pop 380ms cubic-bezier(.2,.8,.2,1) both; }

.qv-rarity { color: var(--rarity); border-color: color-mix(in srgb, var(--rarity) 55%, transparent);
             background: color-mix(in srgb, var(--rarity) 12%, transparent); }
.qv-legendary {
  background-image: linear-gradient(110deg,
    color-mix(in srgb, var(--rarity) 12%, transparent) 40%,
    color-mix(in srgb, var(--rarity) 45%, #fff8e6) 50%,
    color-mix(in srgb, var(--rarity) 12%, transparent) 60%);
  background-size: 250% 100%;
  animation: qv-shine 3.2s linear infinite;
  box-shadow: 0 0 12px color-mix(in srgb, var(--rarity) 35%, transparent);
}

/* Inventory-style item slot */
.qv-slot { box-shadow: inset 0 0 0 1px rgb(120 53 15 / .18), inset 0 -2px 0 rgb(120 53 15 / .08); }

@media (prefers-reduced-motion: reduce) {
  .qv-panel, .qv-rise, .qv-pop, .qv-legendary { animation: none !important; }
}
`;
