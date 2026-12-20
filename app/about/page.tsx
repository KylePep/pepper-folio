import type { ReactNode } from "react";
import Character from "./Character";
import HorizontalRoom from "./HorizontalRoom";
import SideScrollGrid, { GridCell } from "./SideScrollGrid";
import World, { WorldGate } from "./World";
import TitleScreen from "@/components/TitleScreen";
import Collectible from "@/components/collectibles/Collectible";

/*
  Layout convention (5 cols × 5 rows):
    row 1     dead space (header)
    rows 2–3  signs and tags
    row 4     where a Line lives. Its cell only sets WHEN the bubble shows;
              the bubble itself appears above the character's head.
    row 5     the ground

    col 1     always empty: padding after a gate and between grids
    cols 2–4  a sign (span 3); col 5 stays empty next to it
    tags      placed diagonally, e.g. (2,2) and (4,3), so no two touch

  Rule of thumb: no two bubbles share an edge. Any two UI elements get at least
  one empty cell between them. If a sign needs company, give the company its own grid.

  Each world answers one question a hiring manager has:
    Dawn     Who is this?                  → summary, stack, the retail years
    Sunrise  What can he do?               → skills
    Day      Has he done it in production? → state work with numbers, current contract
    Dusk     What does he build alone?     → side projects
    Night    What's he like to work with?  → how I work, contact, the closing quote
*/

/* ---------- Small helpers so each "world" reads like level data ---------- */

/** Static bubble hanging in the air: a level sign / headline. */
function Sign({ world, title, children }: { world?: string; title: string; children?: ReactNode }) {
  return (
    <div className="pixel-bubble flex flex-col gap-2 w-full m-4 z-100">
      {world && <p className="font-pixel-sans text-base uppercase leading-none tracking-widest opacity-70">{world}</p>}
      {title && <span className="text-base lg:text-2xl font-pixel-mono">{title}</span>}
      {/* Sentence case and a larger size: VT323 runs small, and all caps is slow to read in sentences */}
      {children && <div className="font-pixel-sans text-xl leading-none lg:text-2xl">{children}</div>}
    </div>
  );
}

/** Speech bubble: mapped to a cell, but displayed above the character while that cell passes. */
function Say({ children }: { children: ReactNode }) {
  return (
    <div className="say-anchor flex size-full items-center justify-center">
      <div className="pixel-speech-bubble reveal-content z-200">
        <p className="font-pixel-sans text-xl leading-none lg:text-2xl">{children}</p>
      </div>
    </div>
  );
}

/** Say in its standard slot: row 4, cols 2–4. */
function Line({ children }: { children: ReactNode }) {
  return (
    <GridCell col={2} row={4} colSpan={3}>
      <Say>{children}</Say>
    </GridCell>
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

/** Ground across the whole grid in row 5. Match the height to the world's art. */
function Ground({ height }: { height: keyof typeof platformHeights }) {
  return (
    <GridCell col={1} row={5} colSpan={5}>
      <Platform height={height} />
    </GridCell>
  );
}

/** Small floating tag: a tech name, or a number with a label ("200+" "WCAG fixes in 3 days").
 *  With an `image`, it shows the image and flips over to the text when clicked or tapped. */
function Pickup({ amount, label, image }: { amount?: string; label: string; image?: string }) {
  const text = (
    <>
      {amount && <span className="font-pixel-mono">{amount}</span>}
      <span className="font-pixel-sans text-lg uppercase leading-tight lg:text-xl">{label}</span>
    </>
  );

  if (!image) {
    return (
      <div className="pixel-bubble flex items-center justify-center gap-2 text-center text-xs lg:text-xl">
        {text}
      </div>
    );
  }

  return (
    <label className="block cursor-pointer [perspective:600px]">
      {/* Hidden checkbox holds the flipped state: works with mouse, touch and keyboard */}
      <input type="checkbox" className="peer sr-only" aria-label={`Flip ${label}`} />

      <div
        className="grid transition-transform duration-500 [transform-style:preserve-3d]
          peer-checked:[transform:rotateY(180deg)]
          peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-white
          motion-reduce:transition-none"
      >
        {/* Front: the image */}
        <div className="pixel-bubble flex items-center justify-center [grid-area:1/1] [backface-visibility:hidden]">
          <img src={image} alt="" draggable={false} className="h-10 w-auto lg:h-16 [image-rendering:pixelated]" />
        </div>

        {/* Back: the text */}
        <div className="pixel-bubble flex items-center justify-center gap-2 text-center text-xs lg:text-xl [grid-area:1/1] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          {text}
        </div>
      </div>
    </label>
  );
}

/** Link inside a sign's body, so it never needs a bubble of its own. */
function SignLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="mt-2 inline-block underline underline-offset-4">
      {children}
    </a>
  );
}

/** A sign in its standard slot: cols 2–4, starting at row 2. */
function Board({ rows = 1, children, colspan = 3, colStart = 2 }: { rows?: 1 | 2; children: ReactNode; colspan?: 3 | 4; colStart?: number }) {
  return (
    <GridCell col={colStart} row={2} colSpan={colspan} rowSpan={rows}>
      {children}
    </GridCell>
  );
}

/** Two tags placed diagonally so they never touch: (2,2) and (4,3). */
function Tags({ first, second, colStart = 2 }: { first: ReactNode; second?: ReactNode; colStart?: number; }) {
  return (
    <>
      <GridCell col={colStart} row={2} colSpan={2}>{first}</GridCell>
      {second && <GridCell col={colStart + 1} row={3} colSpan={2}>{second}</GridCell>}
    </>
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
          <div className="relative">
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
      <TitleScreen
        id="about"
        title="About: An Adventure"
        subtitle="The Story So Far"
        accent="#ff9d00"
        helpButtonClassName="top-4 left-4"
        description={
          <>
            <p>Travel left to right through my story, one stage at a time.</p>
            <p>Each stop is a chapter: where I started, what I've built, and where I'm headed.</p>
          </>
        }
        controls={[
          { keys: ["←", "→"], action: "Move between stages" },
          { keys: ["Swipe"], action: "Travel on touch" },
          { keys: ["Scroll"], action: "Travel with a mouse" },
        ]}
        startLabel="Start Adventure"
      >
        <HorizontalRoom>
          <div className="flex h-full w-max">

            {/* ================= DAWN: who is this? ================= */}
            <World
              background={[
                { src: "/adventure/1_dawn/dawn_5.png", speed: 0, size: "100cqw auto", align: "top" },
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
              {/* INTRO */}
              <SideScrollGrid>
                <Board colspan={4}>
                  <Sign world="About" title="Kyle Peppersack">
                    Full-stack software engineer with a love for a frontend powered by the backend.
                  </Sign>
                </Board>
                {/* a row below and a column over from the sign, so they don't touch */}
                <GridCell col={4} row={4} colSpan={2}>
                  <Sign title="">
                    <span className="block text-center">Scroll or drag →</span>
                  </Sign>
                </GridCell>
                <Ground height="half" />
              </SideScrollGrid>

              {/* STACK */}
              <SideScrollGrid>
                <Board>
                  <Sign title="What I Work With">
                    <p>React, TypeScript, .NET, Node, PostgreSQL.</p>
                    <p>Mostly production systems, with a lot of accessibility work.</p>
                  </Sign>
                </Board>
                <Line>I've learned crusty code bases and started from scratch.</Line>
                <Ground height="half" />
              </SideScrollGrid>

              {/* RETAIL */}
              <SideScrollGrid>
                <Board>
                  <Sign title="Before Software">
                    Almost 10 years managing retail teams. Good practice for deadlines and difficult conversations.
                  </Sign>
                </Board>
                <Line>I made small games on the side back then.</Line>
                <Ground height="half" />
              </SideScrollGrid>
            </World>

            <Gate time="sunrise" chapter="Skills" platHeight="quarter">
              <p>Work hard, study well, and eat and sleep plenty.</p>
              <p>That is the Turtle Hermit way.</p>
              <p className="mt-2 opacity-70">Master Roshi</p>
              <div className="absolute -bottom-24 left-1/2 -translate-x-1/2">
                <Collectible id="fourStarDragonBall" />
              </div>
            </Gate>

            {/* ================= SUNRISE: what can he do? ================= */}
            <World
              background={[
                { src: "/adventure/2_sunrise/sunrise_6.png", speed: 0, size: "100cqw auto", align: "top" },
                { src: "/adventure/2_sunrise/sunrise_5.png", speed: 0.1 },
                { src: "/adventure/2_sunrise/sunrise_4.png", speed: 0.2 },
                { src: "/adventure/2_sunrise/sunrise_3.png", speed: 0.4 },
                { src: "/adventure/2_sunrise/sunrise_2.png", speed: 0.6 },
                { src: "/adventure/2_sunrise/sunrise_1.png", speed: 0.8 },
              ]}
            >
              {/* BACKEND */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign world="Skill" title="Backend Systems">
                    Auth, relational schemas, and third-party APIs, on new projects and large existing ones.
                  </Sign>
                </Board>
                <Line>After CodeWorks I worked overnights and coded on lunches and days off.</Line>
              </SideScrollGrid>

              <SideScrollGrid>
                <Tags colStart={1} first={<Pickup label=".NET" image="/icons/backend/dotnet.svg" />} second={<Pickup label="NODE" image="/icons/backend/nodejs_express.svg" />} />
              </SideScrollGrid>

              {/* FULL-STACK DELIVERY */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign world="Skill" title="Full-Stack Delivery">
                    I take features from the UI through the API and database to deploy.
                  </Sign>
                </Board>
              </SideScrollGrid>

              <SideScrollGrid>
                <Tags colStart={1} first={<Pickup label="REACT" image="/icons/frontend/react.png" />} second={<Pickup label="TYPESCRIPT" image="/icons/languages/typescript.png" />} />
              </SideScrollGrid>

              {/* ACCESSIBILITY */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign world="Skill" title="Accessibility">
                    WCAG 2.1 remediation on state government sites, using Axe and Siteimprove.
                  </Sign>
                </Board>
              </SideScrollGrid>

              <SideScrollGrid>
                <Tags colStart={1} first={<Pickup label="WCAG 2.1" image="https://www.w3.org/WAI/WCAG21/wcag2.1AA-v" />} />
              </SideScrollGrid>

              {/* AI */}
              <SideScrollGrid>
                <Board colStart={1} rows={2}>
                  <Sign world="Skill" title="LLM Integration">
                    PartyUp uses the Anthropic API to generate a profile schema for each game.
                  </Sign>
                </Board>
                <Tags colStart={4} first={<Pickup label="ANTHROPIC API" image="/icons/misc/anthropic.png" />} />
              </SideScrollGrid>

            </World>

            <Gate time="day" chapter="The Work" platHeight="half">
              <p>It's over 9000!</p>
              <p className="mt-2 opacity-70">Vegeta</p>
            </Gate>

            {/* ================= DAY: has he done it in production? ================= */}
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
              {/* DFM */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign world="In Time Tec · Idaho DFM" title="Plugin Rebuild">
                    Took over a plugin that didn't meet requirements, refactored it to MVC, and wrote most of its production code.
                  </Sign>
                </Board>
                <Line>They asked for me by name for Phase 2.</Line>
                <Ground height="threeQuarter" />
              </SideScrollGrid>

              {/* ITC */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign world="In Time Tec · Idaho Tax Commission" title="Theme Upgrade">
                    Picked up a stalled project with no PM, set up a prod-like dev environment, and shipped the v3 to v4 upgrade.
                  </Sign>
                </Board>
                <Ground height="threeQuarter" />
              </SideScrollGrid>

              {/* NUMBERS: two grids so the three tags never touch */}
              <SideScrollGrid>
                <Tags colStart={1}
                  first={<Pickup amount="200+" label="WCAG fixes in 3 days" />}
                  second={<Pickup amount="500+" label="tasks tracked" />}
                />
                <Tags colStart={4} first={<Pickup amount="2" label="contracts at once" />} />
                <Ground height="threeQuarter" />
              </SideScrollGrid>

              {/* <SideScrollGrid>
              <Ground height="threeQuarter" />
            </SideScrollGrid> */}

              {/* CURRENT */}
              <SideScrollGrid>
                <Board rows={2}>
                  <Sign world="Staying Loud Marketing · Now" title="Site Rebuild">
                    Leading the technical side of a client rebuild, including a custom WordPress filtering plugin.
                  </Sign>
                </Board>
                <Ground height="threeQuarter" />
              </SideScrollGrid>
            </World>

            <Gate time="dusk" chapter="Side Projects" platHeight="half">
              <p>To test your limits and push yourself beyond them.</p>
              <p className="mt-2 opacity-70">Vegeta</p>
            </Gate>

            {/* ================= DUSK: what does he build on his own? ================= */}
            <World
              background={[
                { src: "/adventure/4_dusk/dusk_3.png", speed: 0 },
                { src: "/adventure/4_dusk/dusk_2.png", speed: 0.2 },
              ]}
              foreground={[
                { src: "/adventure/4_dusk/dusk_1.png", speed: 1.5, height: "100%" },
              ]}
            >
              {/* LAID OFF */}
              <SideScrollGrid>
                <Board>
                  <Sign world="February 2026" title="Laid Off" />
                </Board>
                <Line>So I built something.</Line>
              </SideScrollGrid>

              {/* PARTYUP */}
              <SideScrollGrid>
                <Board rows={2}>
                  <Sign world="Side Project" title="PartyUp">
                    <p>Matchmaking for multiplayer gamers. React, .NET, PostgreSQL, Docker, AWS.</p>
                    <SignLink href="https://partyup.kylepep.dev">Try it →</SignLink>
                  </Sign>
                </Board>
                <Line>It's live. Go find a group.</Line>
              </SideScrollGrid>

              {/* WORLD WAR DRAGON */}
              <SideScrollGrid>
                <Board rows={2}>
                  <Sign world="Hackathon · 2nd Place" title="World War Dragon">
                    <p>A clicker RPG with a shared boss fight, built solo in one week.</p>
                    <SignLink href="/projects">See it →</SignLink>
                  </Sign>
                </Board>
                <Line>A valiant effort!</Line>
              </SideScrollGrid>

              {/* Filter Forge */}
              <SideScrollGrid>
                <Board rows={2}>
                  <Sign world="Client Project" title="Filter Forge">
                    <p>A custom WordPress plugin, I couldn't find a plugin that satisfied my client's needs so I built one. Works better than any of the ones I've tested in my opinion.</p>
                    {/* <SignLink href="/projects">See it →</SignLink> */}
                  </Sign>
                </Board>
              </SideScrollGrid>
            </World>

            <Gate time="night" chapter="Miles to Go">
              <p>The woods are lovely, dark and deep,</p>
              <p>But I have promises to keep,</p>
              <p>And miles to go before I sleep,</p>
              <p>And miles to go before I sleep.</p>
              <p className="mt-2 opacity-70">Robert Frost</p>
            </Gate>

            {/* ================= NIGHT: what's he like to work with? ================= */}
            <World
              background={[
                { src: "/adventure/5_night/Starry_night_8.png", speed: 0, repeat: "none", height: "100%", align: "top" },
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
              {/* HOW I WORK */}
              <SideScrollGrid>
                <Board rows={2}>
                  <Sign title="How I Work">
                    <p>I do my best work when I own a feature end to end.</p>
                    <p>I want my code to be easy for the next engineer to work in.</p>
                  </Sign>
                </Board>
              </SideScrollGrid>

              {/* OUTSIDE OF WORK */}
              <SideScrollGrid>
                <Board rows={2}>
                  <Sign title="Outside of work">
                    Longsword fencing - HEMA, Dragon Ball and leather craft.
                  </Sign>
                </Board>
                <GridCell col={3} row={4}>
                  <Collectible id="longSword" size={128} />
                </GridCell>
                <Line>It's so fun to suck at something new.</Line>
              </SideScrollGrid>

              {/* CONTACT: links live inside the sign, so nothing sits right under it */}
              <SideScrollGrid>
                <Board rows={2}>
                  <Sign title="Looking to Switch to Multiplayer">
                    <p>Open to frontend and full-stack roles. Anything else if you give me two weeks to ramp up.</p>
                    <nav className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <i className="hn hn-programming"></i>
                      <a href="/resume.pdf" className="underline underline-offset-4">Résumé</a>
                      <i className="hn hn-github"></i>
                      <a href="https://github.com/KylePep" className="underline underline-offset-4">GitHub</a>
                      <i className="hn hn-linkedin"></i>
                      <a href="https://www.linkedin.com/in/kyle-peppersack" className="underline underline-offset-4">LinkedIn</a>
                      <i className="hn hn-envelope"></i>
                      <a href="mailto:kylepcodes@gmail.com" className="underline underline-offset-4">Email</a>
                    </nav>
                  </Sign>
                </Board>
                <Line>If you made it this far, I appreciate you taking the time.</Line>
              </SideScrollGrid>

              {/* breathing room under the stars */}
              <SideScrollGrid />

              {/* THE END */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign title="The future is still so much bigger than the past.">
                    <span className="opacity-70">Tim Berners-Lee</span>
                  </Sign>
                </Board>

                <GridCell col={4} row={4}>
                  <p className="mt-4 text-sm opacity-70">
                    Icons from{" "}
                    <a href="https://pixeliconlibrary.com" className="underline">Pixel Icon Library</a>{" "}
                    by HackerNoon
                  </p>
                </GridCell>

              </SideScrollGrid>
            </World>
          </div>
        </HorizontalRoom>
        <Character floor={16} stepUp={6400} />
      </TitleScreen>
    </>
  );
}