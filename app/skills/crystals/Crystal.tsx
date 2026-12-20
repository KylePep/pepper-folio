import { useId } from "react";
import Link from "next/link";
import { crystalPalette } from "@/lib/color";
import type { Project } from "@/lib/projects";
import { projectMapHref } from "@/app/projects/world-map/config";
import CrystalGem from "./CrystalGem";

type Props = {
  project: Project;
  active: boolean;
  flipped: boolean;
  position: number;
  count: number;
  onFlip: () => void;
  onActivate: () => void;
};

/* Face text scales with the crystal (its own inline-size container); floors keep tiny neighbours from vanishing. */
const TITLE_SIZE = "max(6px, 6.4cqw)";
const DESC_SHORT_SIZE = "max(6px, 10cqw)";
const DESC_LONG_SIZE = "max(6px, 7cqw)";
const ICON_SIZE = "max(8px, 9cqw)";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

export default function Crystal({
  project,
  active,
  flipped,
  position,
  count,
  onFlip,
  onActivate,
}: Props) {
  const palette = crystalPalette(project.accent);
  const { title, description } = project;
  const descId = useId();
  const long = description.length > 90;

  return (
    <div
      role="group"
      aria-label={`${title}, ${position + 1} of ${count}`}
      className="relative aspect-[100/115.47] w-full"
      style={{ touchAction: "pan-y", containerType: "inline-size" }}
    >
      <div
        className={`crystal-flip absolute inset-0 ${flipped ? "is-flipped" : ""}`}
      >
        {/* Front */}
        <div
          className="crystal-face absolute inset-0"
          inert={flipped}
          aria-hidden={flipped}
        >
          <CrystalGem palette={palette} side="front" />
          {active ? (
            <button
              type="button"
              aria-label={`${title}: show description`}
              onClick={onFlip}
              className={`absolute inset-x-[22%] top-[24%] bottom-[13%] flex items-center justify-center ${FOCUS}`}
              style={{ color: palette.faceText }}
            >
              <span className="absolute inset-x-0 top-0 bottom-[15%] flex items-center justify-center">
                <span
                  className="font-pixel-mono text-center leading-[1.35]"
                  style={{ color: palette.faceText, fontSize: TITLE_SIZE }}
                >
                  {title}
                </span>
              </span>
              <i
                className="hn hn-refresh-solid absolute bottom-0"
                style={{ fontSize: ICON_SIZE }}
                aria-hidden
              />
            </button>
          ) : (
            <div className="absolute inset-x-[22%] top-[24%] bottom-[20%] flex items-center justify-center">
              <span
                className="font-pixel-mono text-center leading-[1.35]"
                style={{ color: palette.faceText, fontSize: TITLE_SIZE }}
              >
                {title}
              </span>
            </div>
          )}
        </div>

        {/* Back */}
        <div
          className="crystal-face crystal-back absolute inset-0"
          inert={!flipped}
          aria-hidden={!flipped}
        >
          <CrystalGem palette={palette} side="back" />
          <Link
            href={projectMapHref(project.id)}
            aria-label={`View ${title} on the map`}
            className={`absolute left-1/2 flex aspect-square -translate-x-1/2 items-center justify-center ${FOCUS}`}
            style={{ color: palette.backText, top: "6%", height: "14%" }}
          >
            <i
              className="hn hn-location-pin-solid"
              style={{ fontSize: ICON_SIZE }}
              aria-hidden
            />
          </Link>
          <button
            type="button"
            aria-label={`Show ${title} name`}
            onClick={onFlip}
            aria-describedby={descId}
            className={`absolute inset-x-[9%] bottom-[13%] flex items-center justify-center ${FOCUS}`}
            style={{ color: palette.backText, top: "22%" }}
          >
            <span
              className="font-pixel-sans absolute inset-x-0 top-0 bottom-[22%] flex items-center justify-center overflow-hidden text-center leading-none"
              style={{ fontSize: long ? DESC_LONG_SIZE : DESC_SHORT_SIZE }}
            >
              <span id={descId} className="line-clamp-6">{description}</span>
            </span>
            <i
              className="hn hn-refresh-solid absolute bottom-0"
              style={{ fontSize: ICON_SIZE }}
              aria-hidden
            />
          </button>
        </div>
      </div>

      {!active && (
        <button
          type="button"
          aria-label={`Show ${title}`}
          onClick={onActivate}
          className={`absolute inset-0 z-10 cursor-pointer ${FOCUS}`}
        />
      )}
    </div>
  );
}
