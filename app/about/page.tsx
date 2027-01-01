import type { ReactNode } from "react";
import Character from "./Character";
import HorizontalRoom from "./HorizontalRoom";
import SideScrollGrid, { GridCell } from "./SideScrollGrid";
import World, { WorldGate } from "./World";
import TitleScreen from "@/components/TitleScreen";
import Collectible from "@/components/collectibles/Collectible";
import { CONTACT } from "@/lib/contact";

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
    Dawn     Who is this?                  → summary + contact links, stack, retail, CodeWorks
    Sunrise  What can he do?               → skills
    Day      Has he done it in production? → state work with numbers, current contract
    Dusk     What does he build alone?     → side projects
    Night    What's he like to work with?  → how I work, contact, the closing quote
*/

/* ---------- Small helpers so each "world" reads like level data ---------- */

/** Static bubble hanging in the air: a level sign / headline.
 *  Heading outline: site header h1 → intro and gate chapters h2 → signs h3. */
function Sign({ world, title, level = 3, children }: { world?: string; title: string; level?: 2 | 3; children?: ReactNode }) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className="pixel-bubble flex flex-col gap-2 w-full m-4 z-100">
      {world && <p className="font-pixel-sans text-base uppercase leading-none tracking-widest opacity-70">{world}</p>}
      {title && <Heading className="text-base lg:text-2xl font-pixel-mono">{title}</Heading>}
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

const contactLinks = [
  { icon: "hn-programming", label: "Résumé", href: CONTACT.resume },
  { icon: "hn-github", label: "GitHub", href: CONTACT.github },
  { icon: "hn-linkedin", label: "LinkedIn", href: CONTACT.linkedin },
  { icon: "hn-envelope", label: "Email", href: CONTACT.email },
];

/** One contact link for the intro's top row: just the icon on mobile, icon over its label on desktop. */
function ContactIcon({ icon, label, href }: (typeof contactLinks)[number]) {
  return (
    <a href={href} aria-label={label} title={label} className="pixel-bubble flex flex-col items-center gap-1 text-center">
      <i className={`hn ${icon} text-2xl lg:text-4xl`} aria-hidden />
      <span className="hidden font-pixel-sans text-lg uppercase leading-none lg:block" aria-hidden>{label}</span>
    </a>
  );
}

/** Résumé and socials, inside a sign's body. Used on the last stop. */
function ContactLinks() {
  return (
    <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      {contactLinks.map(({ icon, label, href }) => (
        <li key={label}>
          <a href={href} className="inline-flex items-center gap-2 underline underline-offset-4">
            <i className={`hn ${icon}`} aria-hidden />
            {label}
          </a>
        </li>
      ))}
    </ul>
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

/** Black transition between worlds: time-of-day icon + chapter name.
 *  `children` (e.g. a collectible) get row 3 to themselves, so they don't depend on the text above. */
function Gate({ children, time, chapter, platHeight = "none" }: { children?: ReactNode; time: TimeOfDay; chapter: string; platHeight?: keyof typeof platformHeights }) {
  return (
    <WorldGate>
      <SideScrollGrid cols={1} rows={4}>
        <GridCell col={1} row={1} rowSpan={2} className="flex-col justify-center gap-4 text-center text-white">
          <TimeIcon time={time} className="size-10 lg:size-16" />
          <h2 className="font-pixel-mono text-base lg:text-xl">{chapter}</h2>
        </GridCell>
        {children && <GridCell col={1} row={3} className="relative z-10">{children}</GridCell>}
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
            <p>Each stop is a chapter: where I started, what I&apos;ve built, and where I&apos;m headed.</p>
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
                {/* Résumé and socials up front (row 1, cols 2–5), for readers who won't travel the whole way */}
                {contactLinks.map((link, i) => (
                  <GridCell key={link.label} col={i + 2} row={1}>
                    <ContactIcon {...link} />
                  </GridCell>
                ))}
                {/* The scroll hint lives inside the sign: a bubble in row 4 would touch it */}
                <Board rows={2} colspan={4}>
                  <Sign world="About · Meridian, ID" title="Kyle Peppersack" level={2}>
                    <p>Full-stack engineer. I&apos;ve shipped production state-government apps, I take over stalled projects, and clients ask for me by name.</p>
                    <p className="mt-3 opacity-70">Scroll or drag →</p>
                  </Sign>
                </Board>
                <Ground height="half" />
              </SideScrollGrid>

              {/* STACK */}
              <SideScrollGrid>
                <Board colspan={4}>
                  <Sign title="What I Work With">
                    <p>React, TypeScript, .NET, Node and PostgreSQL.</p>
                    <p>PHP and WordPress in production for Idaho state agencies, with a lot of accessibility work.</p>
                  </Sign>
                </Board>
                <Line>I&apos;ve taken over legacy codebases and started others from scratch.</Line>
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

              {/* CODEWORKS */}
              <SideScrollGrid>
                <Board>
                  <Sign world="2023" title="CodeWorks">
                    A 13-week, full-time, full-stack bootcamp.
                  </Sign>
                </Board>
                <Line>After it, I worked overnights and coded on lunches and days off.</Line>
                <Ground height="half" />
              </SideScrollGrid>
            </World>

            <Gate time="sunrise" chapter="Skills" platHeight="quarter">
              <Collectible id="fourStarDragonBall" />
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
                    Auth, relational schemas and third-party APIs in .NET and Node, plus production PHP for state clients. New projects and large existing ones.
                  </Sign>
                </Board>
                <Ground height="quarter" />
              </SideScrollGrid>

              <SideScrollGrid>
                <Tags colStart={1} first={<Pickup label=".NET" image="/icons/backend/dotnet.svg" />} second={<Pickup label="NODE" image="/icons/backend/nodejs_express.svg" />} />
                <Tags colStart={4} first={<Pickup label="PHP" image="/icons/languages/php.svg" />} />
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* FULL-STACK DELIVERY */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign world="Skill" title="Full-Stack Delivery">
                    I take features from the UI through the API and database to deploy.
                  </Sign>
                </Board>
                <Ground height="quarter" />
              </SideScrollGrid>

              <SideScrollGrid>
                <Tags colStart={1} first={<Pickup label="REACT" image="/icons/frontend/react.png" />} second={<Pickup label="TYPESCRIPT" image="/icons/languages/typescript.png" />} />
                <Tags colStart={4} first={<Pickup label="POSTGRESQL" image="/icons/database/postgresql.svg" />} />
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* ACCESSIBILITY */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign world="Skill" title="Accessibility">
                    WCAG 2.1 remediation on state government sites, using Axe and Siteimprove.
                  </Sign>
                </Board>
                <Ground height="quarter" />
              </SideScrollGrid>

              <SideScrollGrid>
                <Tags colStart={1} first={<Pickup label="WCAG 2.1" image="/icons/misc/wcag.svg" />} />
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* AI */}
              <SideScrollGrid>
                <Board colStart={1} rows={2} colspan={4}>
                  <Sign world="Skill" title="LLM Integration">
                    PartyUp uses the Anthropic API to generate a profile schema for each game.
                  </Sign>
                </Board>
                <Ground height="quarter" />
              </SideScrollGrid>

              <SideScrollGrid>
                <Tags colStart={1} first={<Pickup label="ANTHROPIC API" image="/icons/misc/anthropic.png" />} />
                <Ground height="quarter" />
              </SideScrollGrid>

            </World>

            <Gate time="day" chapter="The Work" platHeight="half" />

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
              {/* FREELANCE */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign world="Freelance · 2024–25" title="Small-Business Sites">
                    Built client sites and web apps in Vue, from requirements through deploy and support. I was the designer too.
                  </Sign>
                </Board>
                <Ground height="threeQuarter" />
              </SideScrollGrid>

              {/* DFM */}
              <SideScrollGrid>
                <GridCell col={2} row={1} colSpan={3}><Pickup amount="2" label="contracts at once" /></GridCell>
                <Board rows={2} colspan={4}>
                  <Sign world="In Time Tec · Idaho DFM · 2025–26" title="Plugin Rebuild">
                    Took over a plugin that didn&apos;t meet requirements, refactored it to MVC, and wrote most of its production code.
                  </Sign>
                </Board>

                <Ground height="threeQuarter" />
              </SideScrollGrid>

              {/* ITC */}
              <SideScrollGrid>
                <GridCell col={2} row={1} colSpan={3}><Pickup amount="500+" label="tasks tracked" /></GridCell>

                <Board rows={2} colspan={4}>
                  <Sign world="In Time Tec · Idaho Tax Commission · 2025–26" title="Theme Upgrade">
                    Picked up a stalled project with no PM, set up a prod-like dev environment, and shipped the v3 to v4 upgrade.
                  </Sign>
                </Board>
                <Ground height="threeQuarter" />
              </SideScrollGrid>

              {/* NUMBERS: two grids so the three tags never touch */}
              <SideScrollGrid>
                <GridCell col={1} row={1} colSpan={4}><Pickup amount="200+" label="WCAG fixes in 3 days" /></GridCell>
                <Line>They asked for me by name for Phase 2.</Line>
                {/* <Tags colStart={1}
                  first={<Pickup amount="200+" label="WCAG fixes in 3 days" />}
                  second={<Pickup amount="500+" label="tasks tracked" />}
                />
                <Tags colStart={4} first={<Pickup amount="2" label="contracts at once" />} /> */}
                <Ground height="threeQuarter" />
              </SideScrollGrid>

              {/* <SideScrollGrid>
              <Ground height="threeQuarter" />
            </SideScrollGrid> */}

              {/* CURRENT */}
              <SideScrollGrid>
                <Board rows={2} colStart={1} colspan={4}>
                  <Sign world="Staying Loud Marketing · 2026–Now" title="Site Rebuild">
                    Leading the technical side of a client rebuild, including a custom WordPress filtering plugin.
                  </Sign>
                </Board>
                <Ground height="threeQuarter" />
              </SideScrollGrid>
            </World>

            <Gate time="dusk" chapter="Side Projects" platHeight="half" />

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
              {/* BETWEEN CONTRACTS */}
              <SideScrollGrid>
                <Board>
                  <Sign world="Feb–Jun 2026" title="Between Contracts" />
                </Board>
                <Line>So I built something.</Line>
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* PARTYUP */}
              <SideScrollGrid>
                <Board rows={2} colStart={1} colspan={4}>
                  <Sign world="Side Project" title="PartyUp">
                    <p>Matchmaking for multiplayer gamers. React, .NET, PostgreSQL, Docker, Render.</p>
                    <SignLink href="https://partyup.kylepep.dev">Try it →</SignLink>
                  </Sign>
                </Board>
                <Line>It&apos;s live. Go find a group.</Line>
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* WORLD WAR DRAGON */}
              <SideScrollGrid>
                <Board rows={2} colStart={1} colspan={4}>
                  <Sign world="Hackathon · 2nd Place" title="World War Dragon">
                    <p>A clicker RPG with a shared boss fight, built solo in one week.</p>
                    <SignLink href="/projects">See it →</SignLink>
                  </Sign>
                </Board>
                <Line>A valiant effort!</Line>
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* Filter Forge */}
              <SideScrollGrid >
                <Board rows={2} colStart={1} colspan={4}>
                  <Sign world="Client Project" title="Filter Forge">
                    <p>Built when no existing plugin met my client&apos;s needs. Highly customizable and works directly inside Elementor.</p>
                    <p>It respects tag and metadata hierarchies instead of dumping every option into one flat list.</p>
                    {/* <SignLink href="/projects">See it →</SignLink> */}
                  </Sign>
                </Board>
                <Ground height="quarter" />
              </SideScrollGrid>
            </World>

            <Gate time="night" chapter="Miles to Go" platHeight="quarter" >
              <Collectible id="longSword" size={128} />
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
                { src: "/adventure/5_night/Starry_night_1.png", speed: 1.4, height: "100%", x: "64px" },
              ]}
            >
              {/* HOW I WORK */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign title="How I Work">
                    <p>I do my best work when I own a feature end to end.</p>
                    <p>I want my code to be easy for the next engineer to work in.</p>
                  </Sign>
                </Board>
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* OUTSIDE OF WORK */}
              <SideScrollGrid>
                <Board rows={2}>
                  <Sign title="Outside of work">
                    Longsword fencing (HEMA), leathercraft, and Dragon Ball.
                  </Sign>
                </Board>
                <Line>The fun part is learning under pressure.</Line>
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* CONTACT: links live inside the sign, so nothing sits right under it */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  <Sign title="Looking to Switch to Multiplayer">
                    <p>Open to frontend and full-stack roles. I ramp up fast on unfamiliar codebases.</p>
                    <ContactLinks />
                  </Sign>
                </Board>
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* breathing room under the stars */}
              <SideScrollGrid>
                <Line>If you made it this far, I appreciate you taking the time.</Line>
                <Ground height="quarter" />
              </SideScrollGrid>

              {/* THE END */}
              <SideScrollGrid>
                <Board rows={2} colspan={4}>
                  {/* A quote, not a section: blockquote instead of a heading */}
                  <Sign title="">
                    <figure>
                      <blockquote className="font-pixel-mono text-base lg:text-2xl">The future is still so much bigger than the past.</blockquote>
                      <figcaption className="mt-2 opacity-70">Tim Berners-Lee</figcaption>
                    </figure>
                  </Sign>
                </Board>

                <GridCell col={3} colSpan={2} row={4} className="flex gap-4 z-100">
                  <p className="text-sm opacity-70">
                    Icons from{" "}
                    <a href="https://pixeliconlibrary.com" className="underline">Pixel Icon Library</a>{" "}
                    by HackerNoon
                  </p>
                  <p className="text-sm opacity-70">
                    Parallax backgrounds by{" "}
                    <a href="https://ansimuz.itch.io" className="underline">Luis Zuno (@ansimuz)</a>
                  </p>
                </GridCell>

                <Ground height="quarter" />
              </SideScrollGrid>
            </World>
          </div>
        </HorizontalRoom>
        <Character floor={16} stepUp={6400} />
      </TitleScreen>
    </>
  );
}