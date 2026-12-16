import type { ReactNode } from "react";
import Character from "./Character";
import HorizontalRoom from "./HorizontalRoom";
import SideScrollGrid, { GridCell } from "./SideScrollGrid";
import World, { WorldGate } from "./World";

/*
  Layout convention (rows = 4):
    rows 1–2  signs (neutral, informative)
    row 3     speech bubbles: the cell right above the character
    row 4     the ground. The character runs along here, about one cell tall.
  When a platform raises him, his bubble moves up to row 2.
*/

/* ---------- Small helpers so each "world" reads like level data ---------- */

/** Static bubble hanging in the air: a level sign / headline. */
function Sign({ world, title, children }: { world?: string; title: string; children?: ReactNode }) {
  return (
    <div className="pixel-bubble flex flex-col gap-2 w-full m-4 z-100">
      {world && <p className="font-pixel-sans text-sm uppercase opacity-70">{world}</p>}
      {title && <span className="text-base lg:text-3xl font-pixel-mono">{title}</span>}
      {children && <div className="font-pixel-sans text-sm lg:text-base">{children}</div>}
    </div>
  );
}

/** Speech bubble: mapped to a cell, but displayed above the character while that cell passes. */
function Say({ children }: { children: ReactNode }) {
  return (
    <div className="say-anchor flex size-full items-center justify-center">
      <div className="text-black pixel-speech-bubble reveal-content z-200">
        <p className="font-pixel-sans text-sm lg:text-base">{children}</p>
      </div>
    </div>
  );
}

/** Platform anchored to the bottom of its cell. Height controls how high the character rises. */
const platformHeights = {
  full: "h-full",
  threeQuarter: "h-3/4",
  half: "h-1/2",
  quarter: "h-1/4",
  none: "h-0",
} as const;

function Platform({ height = "full", visible = false }: { height?: keyof typeof platformHeights; visible?: boolean }) {
  return (
    <div className="flex h-full w-full items-end">
      <div data-platform className={`${platformHeights[height]} w-full bg-[url(/grass_block.png)] bg-cover scale-x-110 ${visible ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}

/** Floating pickup: "+1 VUE", "+200 WCAG fixes". */
function Pickup({ amount = "+1", label }: { amount?: string; label: string }) {
  return (
    <div className="pixel-bubble font-pixel-sans text-center text-xs lg:text-xl">
      {amount} {label}
    </div>
  );
}

/* ---------- Time-of-day icons: 9×9 pixel art drawn as SVG ---------- */

const icons = {
  sunrise: {
    color: "#f9a03f",
    pixels: [
      ".........",
      "....#....",
      ".#.....#.",
      "...###...",
      "..#####..",
      "#.#####.#",
      "#########",
      ".........",
      ".........",
    ],
  },
  day: {
    color: "#ffd84a",
    pixels: [
      "....#....",
      ".#.....#.",
      "...###...",
      "..#####..",
      "#.#####.#",
      "..#####..",
      "...###...",
      ".#.....#.",
      "....#....",
    ],
  },
  dusk: {
    color: "#e8613c",
    pixels: [
      ".........",
      ".........",
      ".........",
      "...###...",
      "..#####..",
      ".#######.",
      "#########",
      ".........",
      ".........",
    ],
  },
  night: {
    color: "#e8e6d9",
    pixels: [
      ".........",
      "...####..",
      "..###....",
      ".###.....",
      ".###.....",
      ".###.....",
      "..###....",
      "...####..",
      ".........",
    ],
  },
} as const;

type TimeOfDay = keyof typeof icons;

function TimeIcon({ time, className = "" }: { time: TimeOfDay; className?: string }) {
  const { color, pixels } = icons[time];
  return (
    <svg viewBox="0 0 9 9" shapeRendering="crispEdges" role="img" aria-label={time} className={className}>
      {pixels.flatMap((row, y) =>
        [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} /> : null)),
      )}
    </svg>
  );
}

/** Black transition between worlds: time-of-day icon + chapter name. */
function Gate({ children, time, chapter, platHeight = "none" }: { children?: ReactNode; time: TimeOfDay; chapter: string; platHeight?: keyof typeof platformHeights }) {
  return (
    <WorldGate>
      <SideScrollGrid cols={1} rows={4}>
        <GridCell col={1} row={1} rowSpan={2} className="flex-col justify-center gap-4 text-center text-white">
          <TimeIcon time={time} className="size-10 lg:size-16" />
          <p className="font-pixel-mono text-base lg:text-xl">{chapter}</p>
          <div>
            {children}
          </div>
        </GridCell>
        <GridCell col={1} row={4}><Platform height={platHeight} /></GridCell>
      </SideScrollGrid>
    </WorldGate>
  );
}

/* ---------- The level ---------- */

export default function AboutPage() {
  return (
    <>
      <HorizontalRoom>
        <div className="flex h-full w-max">

          {/* ================= DAWN: where it started ================= */}
          <World
            background={[
              { src: "/adventure/1_dawn/dawn_5.png", speed: 0 },
              { src: "/adventure/1_dawn/dawn_4.png", speed: 0.1 },
              { src: "/adventure/1_dawn/dawn_3.png", speed: 0.12 },
              { src: "/adventure/1_dawn/dawn_2.png", speed: 0.15, height: "100%" },
              { src: "/adventure/1_dawn/dawn_1.png", speed: 0.2, height: "100%" },
              { src: "/adventure/1_dawn/dawn_0.png", speed: 0.8, height: "100%" },
            ]}
            foreground={[
              { src: "/adventure/1_dawn/dawn_0.png", speed: 1.4, height: "50%" },
            ]}
          >
            {/* START */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={3}>
                <Sign world="About" title="Kyle Peppersack">
                  Full-stack software engineer. Meridian, Idaho.
                </Sign>
              </GridCell>
              <GridCell col={3} row={3}>
                <Sign title="">
                  <span className="block text-center">Scroll or drag →</span>
                </Sign>
              </GridCell>
              {/* <GridCell col={2} row={3}>
                <Say>Might as well start at the beginning.</Say>
              </GridCell> */}
              <GridCell col={1} row={4} colSpan={3}><Platform height="half" /></GridCell>
            </SideScrollGrid>

            <SideScrollGrid>

            </SideScrollGrid>

            {/* RETAIL */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={2} colSpan={2}>
                <Sign world="Chapter 1" title="Retail">
                  Nearly 10 years as a retail manager. Hiring, training, and fixing problems in real time.
                </Sign>
              </GridCell>
              <GridCell col={2} row={3} colSpan={2}>
                <Say>Nights off went to code. My sleep schedule never fully recovered.</Say>
              </GridCell>
              <GridCell col={1} row={4} colSpan={3}><Platform height="half" /></GridCell>
            </SideScrollGrid>
          </World>

          <Gate time="sunrise" chapter="Training Arc" platHeight="quarter">
            <p>Work hard, study well, and eat and sleep plenty.</p>
            <p>That is the Turtle Hermit way.</p>
            <p className="mt-2 opacity-70">Master Roshi</p>
          </Gate>

          {/* ================= SUNRISE: learning ================= */}
          <World
            background={[
              { src: "/adventure/2_sunrise/sunrise_6.png", speed: 0 },
              { src: "/adventure/2_sunrise/sunrise_5.png", speed: 0.1 },
              { src: "/adventure/2_sunrise/sunrise_4.png", speed: 0.2 },
              { src: "/adventure/2_sunrise/sunrise_3.png", speed: 0.4 },
              { src: "/adventure/2_sunrise/sunrise_2.png", speed: 0.6 },
              { src: "/adventure/2_sunrise/sunrise_1.png", speed: 0.8 },
            ]}
          >
            {/* CODEWORKS */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={2}>
                <Sign world="Chapter 2" title="CodeWorks">
                  13-week full-time immersive, full stack. Graduated September 2023.
                </Sign>
              </GridCell>
              <GridCell col={3} row={1}><Pickup label="VUE" /></GridCell>
              <GridCell col={3} row={2}><Pickup label=".NET" /></GridCell>
              <GridCell col={2} row={3} colSpan={2}>
                <Say>Not the Hyperbolic Time Chamber. Felt like it, though.</Say>
              </GridCell>
            </SideScrollGrid>

            {/* HACKATHON: a small rise for variety */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={2}>
                <Sign title="Hackathon: 2nd Place">
                  World War Dragon. A multiplayer game with a shared world, built in one week.
                </Sign>
              </GridCell>
              <GridCell col={3} row={1}>
                <a href="/projects" className="pixel-bubble font-pixel-sans block text-center text-sm lg:text-base">
                  View project →
                </a>
              </GridCell>
              <GridCell col={2} row={2} colSpan={2} className="items-end">
                <Say>Second place. I've made peace with it. Mostly.</Say>
              </GridCell>
            </SideScrollGrid>
          </World>

          <Gate time="day" chapter="Shipping" platHeight="half">
            <p>It's over 9000!</p>
            <p className="mt-2 opacity-70">Vegeta</p>
          </Gate>

          {/* ================= DAY: professional work ================= */}
          <World
            background={[
              { src: "/adventure/3_day/day_6.png", speed: 0 },
              { src: "/adventure/3_day/day_5.png", speed: 0.1 },
              { src: "/adventure/3_day/day_4.png", speed: 0.2 },
              { src: "/adventure/3_day/day_3.png", speed: 0.4 },
              { src: "/adventure/3_day/day_2.png", speed: 0.6, height: "80%" },
              { src: "/adventure/3_day/day_1.png", speed: 1, height: "30%" },
            ]}
          >
            {/* FREELANCE */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={2}>
                <Sign world="Chapter 3" title="Freelance">
                  2024–2025. Websites and web apps for small businesses, from first call to deploy.
                </Sign>
              </GridCell>
              <GridCell col={2} row={3} colSpan={2}>
                <Say>Developer, designer, and support line. Same guy.</Say>
              </GridCell>
              <GridCell col={1} row={4} colSpan={3}><Platform height="threeQuarter" /></GridCell>
            </SideScrollGrid>

            {/* IN TIME TEC */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={2}>
                <Sign title="In Time Tec">
                  Software Engineer, 2025–2026. Production apps for Idaho state agencies, two contracts at once.
                </Sign>
              </GridCell>
              <GridCell col={2} row={3} colSpan={2}>
                <Say>Two contracts. One of me.</Say>
              </GridCell>
              <GridCell col={1} row={4} colSpan={3}><Platform height="threeQuarter" /></GridCell>
            </SideScrollGrid>

            {/* LOOT: a short staircase */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1}><Pickup amount="+200" label="WCAG fixes in 3 days" /></GridCell>
              <GridCell col={2} row={1}><Pickup amount="+500" label="tasks tracked" /></GridCell>
              <GridCell col={3} row={1}><Pickup label="stalled project, unstalled" /></GridCell>
              <GridCell col={3} row={1}><Pickup label="plugin rebuilt (MVC)" /></GridCell>
              <GridCell col={2} row={2} colSpan={2} className="items-end">
                <Say>Asked back by name for Phase 2. I'll take it.</Say>
              </GridCell>
              <GridCell col={1} row={4} colSpan={3}><Platform height="threeQuarter" /></GridCell>
            </SideScrollGrid>
          </World>

          <Gate time="dusk" chapter="Continue?" platHeight="half">
            <p>To test your limits and push yourself beyond them.</p>
            <p className="mt-2 opacity-70">Vegeta</p>
          </Gate>

          {/* ================= DUSK: setback and respawn ================= */}
          <World
            background={[
              { src: "/adventure/4_dusk/dusk_3.png", speed: 0 },
              { src: "/adventure/4_dusk/dusk_2.png", speed: 0.2 },
            ]}
            foreground={[
              { src: "/adventure/4_dusk/dusk_1.png", speed: 1.5, height: "100%" },
            ]}
          >
            {/* CONTRACT ENDS */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={3}>
                <Sign world="Chapter 4" title="Game Over">
                  February 2026. Laid off.
                </Sign>
              </GridCell>
              <GridCell col={2} row={2} colSpan={2}>
                <Sign world="" title="Continue?">
                  <p className="font-pixel-sans">▶ YES&nbsp;&nbsp;&nbsp;NO</p>
                </Sign>
              </GridCell>
              <GridCell col={3} row={3}>
                <Say>Obviously.</Say>
              </GridCell>
            </SideScrollGrid>

            {/* PARTYUP */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={2}>
                <Sign title="PartyUp">
                  Matchmaking for multiplayer gamers. Uses the Anthropic API to generate per-game profiles.
                </Sign>
              </GridCell>
              <GridCell col={3} row={1}>
                <a href="https://partyup.kylepep.dev" className="pixel-bubble font-pixel-sans block text-center text-sm lg:text-base">
                  Play it →
                </a>
              </GridCell>
              <GridCell col={3} row={2}><Pickup label="TYPESCRIPT" /></GridCell>
              <GridCell col={2} row={3}>
                <Say>Built my own party. Seemed fitting.</Say>
              </GridCell>
            </SideScrollGrid>

            {/* STAYING LOUD */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={2}>
                <Sign title="Staying Loud Marketing">
                  Contract full-stack developer, June 2026 to now. Leading a client site rebuild.
                </Sign>
              </GridCell>
              <GridCell col={3} row={1}><Pickup label="DOCKER" /></GridCell>
              <GridCell col={3} row={2}><Pickup label="AWS" /></GridCell>
              <GridCell col={2} row={3} colSpan={2}>
                <Say>Back on the road.</Say>
              </GridCell>
            </SideScrollGrid>
          </World>

          <Gate time="night" chapter="Miles to Go" >
            <p>The woods are lovely, dark and deep,</p>
            <p>But I have promises to keep,</p>
            <p>And miles to go before I sleep,</p>
            <p>And miles to go before I sleep.</p>
            <p className="mt-2 opacity-70">Robert Frost</p>
          </Gate>

          {/* ================= NIGHT: now, and what's next ================= */}
          <World
            background={[
              { src: "/adventure/5_night/Starry_night_8.png", speed: 0 },
              { src: "/adventure/5_night/Starry_night_7.png", speed: 0.1 },
              { src: "/adventure/5_night/Starry_night_6.png", speed: 0.12 },
              { src: "/adventure/5_night/Starry_night_5.png", speed: 0.15, height: "100%" },
              { src: "/adventure/5_night/Starry_night_4.png", speed: 0.2, height: "100%" },
              { src: "/adventure/5_night/Starry_night_3.png", speed: 0.4, height: "100%" },
              { src: "/adventure/5_night/Starry_night_2.png", speed: 0.8, height: "100%" },
            ]}
            foreground={[
              { src: "/adventure/5_night/Starry_night_1.png", speed: 1.4, height: "100%" },
            ]}
          >
            {/* FROST */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={2} row={3} colSpan={2}>
                <Say>Miles to go. Fine by me.</Say>
              </GridCell>
            </SideScrollGrid>

            {/* OFF THE CLOCK */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={2}>
                <Sign title="Off the Clock">
                  HEMA, fitness, game design, and Dragon Ball. Anything with a skill curve.
                </Sign>
              </GridCell>
              <GridCell col={2} row={3} colSpan={2}>
                <Say>HEMA is sword fighting. Yes, with real swords.</Say>
              </GridCell>
            </SideScrollGrid>

            {/* PLAYER 2 WANTED */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={1} colSpan={3}>
                <Sign title="Player 2 Wanted">
                  Looking for a team that needs a full-stack engineer.
                </Sign>
              </GridCell>
              <GridCell col={2} row={2} colSpan={2}>
                <nav className="pixel-bubble font-pixel-sans flex flex-wrap justify-center gap-4 text-sm lg:text-base">
                  <a href="/resume.pdf">Résumé</a>
                  <a href="https://github.com/KylePep">GitHub</a>
                  <a href="https://www.linkedin.com/in/kyle-peppersack">LinkedIn</a>
                  <a href="mailto:kylepcodes@gmail.com">Email</a>
                </nav>
              </GridCell>
              <GridCell col={1} row={3}>
                <Say>Thanks for walking with me.</Say>
              </GridCell>
            </SideScrollGrid>

            {/* breathing room under the stars */}
            <SideScrollGrid cols={3} rows={4} />

            {/* THE END */}
            <SideScrollGrid cols={3} rows={4}>
              <GridCell col={1} row={2} colSpan={3}>
                <Sign title="The future is still so much bigger than the past.">
                  <span className="opacity-70">Tim Berners-Lee</span>
                </Sign>
              </GridCell>
            </SideScrollGrid>
          </World>
        </div>
      </HorizontalRoom>
      <Character floor={16} stepUp={6400} />
    </>
  );
}